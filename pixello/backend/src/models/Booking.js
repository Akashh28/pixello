import { query, queryOne, execute, getConnection } from '../config/database.js';
import { randomUUID } from 'node:crypto';

class Booking {
  static async create(bookingData) {
    const sql = `
      INSERT INTO bookings
      (customer_id, professional_id, service_id, booking_type, booking_date, start_time, end_time, location, notes, total_amount)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const result = await execute(sql, [
      bookingData.customer_id,
      bookingData.professional_id,
      bookingData.service_id,
      bookingData.booking_type,
      bookingData.booking_date,
      bookingData.start_time || null,
      bookingData.end_time || null,
      bookingData.location || null,
      bookingData.notes || null,
      bookingData.total_amount,
    ]);
    return result.insertId;
  }

  static async createWithConflictCheck(bookingData) {
    const connection = await getConnection();
    try {
      await connection.beginTransaction();
      // Serialize booking attempts for this professional, even when no booking exists yet.
      const [professionalRows] = await connection.query(
        'SELECT id FROM professional_profiles WHERE id = ? FOR UPDATE',
        [bookingData.professional_id]
      );
      if (!professionalRows.length) {
        const error = new Error('Professional not found.');
        error.statusCode = 404;
        throw error;
      }

      const normalizeTime = (value) => value && value.length === 5 ? value + ':00' : value;

      // Respect a professional's custom availability for this date.
      const [availabilityRows] = await connection.query(
        'SELECT start_time, end_time, is_available FROM availability WHERE professional_id = ? AND available_date = ? FOR UPDATE',
        [bookingData.professional_id, bookingData.booking_date]
      );

      if (bookingData.booking_type === 'hourly') {
        const startTime = normalizeTime(bookingData.start_time);
        const endTime = normalizeTime(bookingData.end_time);
        const withinDefaultHours = startTime >= '09:00:00' && endTime <= '18:00:00';
        const slotIsOpen = availabilityRows.length === 0
          ? withinDefaultHours
          : availabilityRows.some((slot) =>
              Number(slot.is_available) === 1 &&
              slot.start_time <= startTime &&
              slot.end_time >= endTime
            );

        if (!slotIsOpen) {
          const error = new Error('The selected time is outside this professional’s available hours.');
          error.statusCode = 409;
          throw error;
        }
      } else if (availabilityRows.length > 0 && !availabilityRows.some((slot) => Number(slot.is_available) === 1)) {
        const error = new Error('This professional is unavailable on the selected date.');
        error.statusCode = 409;
        throw error;
      }

      const [existingBookings] = await connection.query(
        "SELECT id, booking_type, start_time, end_time FROM bookings WHERE professional_id = ? AND booking_date = ? AND status IN ('pending','accepted','confirmed','in_progress') FOR UPDATE",
        [bookingData.professional_id, bookingData.booking_date]
      );
      for (const existing of existingBookings) {
        if (bookingData.booking_type !== 'hourly' || existing.booking_type !== 'hourly') {
          const error = new Error('This professional already has a booking on the selected date.');
          error.statusCode = 409;
          throw error;
        }
        const [overlapRows] = await connection.query(
          'SELECT 1 AS overlap_found WHERE CAST(? AS TIME) < CAST(? AS TIME) AND CAST(? AS TIME) > CAST(? AS TIME)',
          [normalizeTime(bookingData.start_time), existing.end_time, normalizeTime(bookingData.end_time), existing.start_time]
        );
        if (overlapRows.length) {
          const error = new Error('The selected time overlaps with an existing booking.');
          error.statusCode = 409;
          throw error;
        }
      }
      const [result] = await connection.execute(
        'INSERT INTO bookings (customer_id, professional_id, service_id, booking_type, booking_date, start_time, end_time, location, notes, total_amount) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [bookingData.customer_id, bookingData.professional_id, bookingData.service_id, bookingData.booking_type, bookingData.booking_date, bookingData.start_time || null, bookingData.end_time || null, bookingData.location || null, bookingData.notes || null, bookingData.total_amount]
      );
      // Create the pending payment in the same transaction so a failed payment
      // row cannot leave a booking without its corresponding payment record.
      const transactionRef = `txn_${Date.now()}_${randomUUID().replace(/-/g, '').slice(0, 12)}`;
      await connection.execute(
        'INSERT INTO payments (booking_id, amount, method, status, transaction_ref) VALUES (?, ?, ?, ?, ?)',
        [result.insertId, bookingData.total_amount, 'card', 'pending', transactionRef]
      );

      await connection.commit();
      return result.insertId;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  static async findAll({ limit = 50, offset = 0 } = {}) {
    return await query('SELECT * FROM bookings ORDER BY created_at DESC LIMIT ? OFFSET ?', [limit, offset]);
  }

  static async findByProfessionalsId(professionalId) {
    const sql = `
      SELECT b.*, u.full_name as customer_name, s.title as service_title
      FROM bookings b
      JOIN users u ON b.customer_id = u.id
      JOIN services s ON b.service_id = s.id
      WHERE b.professional_id = ?
      ORDER BY b.created_at DESC
    `;
    return await query(sql, [professionalId]);
  }

  static async findByCustomerId(customerId) {
    const sql = `
      SELECT b.*, p.headline as professional_headline, p.city as professional_city
      FROM bookings b
      JOIN professional_profiles p ON b.professional_id = p.id
      WHERE b.customer_id = ?
      ORDER BY b.created_at DESC
    `;
    return await query(sql, [customerId]);
  }

  static async findById(id) {
    const sql = `
      SELECT b.*, u.full_name as customer_name, u.email as customer_email, u.phone as customer_phone,
             p.user_id AS professional_user_id, p.headline as professional_headline, p.city as professional_city,
             s.title as service_title, s.hourly_price, s.day_price, s.project_price
      FROM bookings b
      JOIN users u ON b.customer_id = u.id
      JOIN professional_profiles p ON b.professional_id = p.id
      JOIN services s ON b.service_id = s.id
      WHERE b.id = ?
    `;
    return await queryOne(sql, [id]);
  }

  static async updateStatus(id, status, notes = null) {
    const fields = [];
    const values = [];

    if (status !== undefined) {
      fields.push('status = ?');
      values.push(status);
    }
    if (notes !== undefined) {
      fields.push('notes = ?');
      values.push(notes);
    }

    if (fields.length === 0) return null;

    values.push(id);
    const sql = `UPDATE bookings SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
    await execute(sql, values);
    return await this.findById(id);
  }

  static async update(id, bookingData) {
    const fields = [];
    const values = [];

    if (bookingData.booking_type !== undefined) {
      fields.push('booking_type = ?');
      values.push(bookingData.booking_type);
    }
    if (bookingData.booking_date !== undefined) {
      fields.push('booking_date = ?');
      values.push(bookingData.booking_date);
    }
    if (bookingData.start_time !== undefined) {
      fields.push('start_time = ?');
      values.push(bookingData.start_time);
    }
    if (bookingData.end_time !== undefined) {
      fields.push('end_time = ?');
      values.push(bookingData.end_time);
    }
    if (bookingData.location !== undefined) {
      fields.push('location = ?');
      values.push(bookingData.location);
    }
    if (bookingData.notes !== undefined) {
      fields.push('notes = ?');
      values.push(bookingData.notes);
    }
    if (bookingData.total_amount !== undefined) {
      fields.push('total_amount = ?');
      values.push(bookingData.total_amount);
    }

    if (fields.length === 0) return null;

    values.push(id);
    const sql = `UPDATE bookings SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
    await execute(sql, values);
    return await this.findById(id);
  }

  static async cancel(id) {
    const sql = 'UPDATE bookings SET status = ? WHERE id = ?';
    await execute(sql, ['cancelled', id]);
    return await this.findById(id);
  }

  static async findByStatus(status, limit = 50, offset = 0) {
    const sql = 'SELECT * FROM bookings WHERE status = ? ORDER BY created_at DESC LIMIT ? OFFSET ?';
    return await query(sql, [status, limit, offset]);
  }

  static async delete(id) {
    const sql = 'DELETE FROM bookings WHERE id = ?';
    const result = await execute(sql, [id]);
    return result.affectedRows > 0;
  }

  static async getBookingCount(professionalId, date) {
    const sql = `
      SELECT COUNT(*) as count FROM bookings
      WHERE professional_id = ? AND booking_date = ?
      AND status IN ('pending', 'accepted', 'confirmed', 'in_progress')
    `;
    const result = await query(sql, [professionalId, date]);
    return result[0]?.count || 0;
  }
}

export { Booking };