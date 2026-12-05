import { query, queryOne, execute, getConnection } from '../config/database.js';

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

      // Lock the professional's bookings for that date
      const conflictSql = `
        SELECT id FROM bookings
        WHERE professional_id = ?
        AND booking_date = ?
        AND status IN ('pending', 'accepted', 'confirmed', 'in_progress')
        FOR UPDATE
      `;
      const existingBookings = await connection.query(conflictSql, [
        bookingData.professional_id,
        bookingData.booking_date,
      ]);

      if (existingBookings[0].length > 0) {
        // Check for time overlap
        for (const existing of existingBookings[0]) {
          const checkSql = `
            SELECT 1 FROM bookings
            WHERE id = ?
            AND (
              (start_time < ? AND end_time > ?) OR
              (start_time > ? AND start_time < ?) OR
              (end_time > ? AND end_time < ?)
            )
          `;
        }
      }

      // Create the booking
      const result = await connection.execute(
        `INSERT INTO bookings
        (customer_id, professional_id, service_id, booking_type, booking_date, start_time, end_time, location, notes, total_amount)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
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
        ]
      );

      await connection.commit();
      return result[0].insertId;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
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
             p.headline as professional_headline, p.city as professional_city,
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