import { query, queryOne, execute } from '../config/database.js';

class Availability {
  static async create(professionalId, availabilityData) {
    const sql = `
      INSERT INTO availability (professional_id, available_date, start_time, end_time, is_available)
      VALUES (?, ?, ?, ?, ?)
    `;
    const result = await execute(sql, [
      professionalId,
      availabilityData.available_date,
      availabilityData.start_time || '09:00:00',
      availabilityData.end_time || '18:00:00',
      availabilityData.is_available !== undefined ? (availabilityData.is_available ? 1 : 0) : 1,
    ]);
    return result.insertId;
  }

  static async findByProfessionalId(professionalId, filters = {}) {
    const conditions = ['professional_id = ?'];
    const values = [professionalId];

    if (filters.date) {
      conditions.push('available_date = ?');
      values.push(filters.date);
    }
    if (filters.from) {
      conditions.push('available_date >= ?');
      values.push(filters.from);
    }
    if (filters.to) {
      conditions.push('available_date <= ?');
      values.push(filters.to);
    }

    return await query(
      'SELECT * FROM availability WHERE ' + conditions.join(' AND ') +
      ' ORDER BY available_date ASC, start_time ASC',
      values
    );
  }

  static async findByDate(professionalId, date) {
    return await query(
      'SELECT * FROM availability WHERE professional_id = ? AND available_date = ? ORDER BY start_time ASC',
      [professionalId, date]
    );
  }

  static async hasOverlap(professionalId, date, startTime, endTime, excludeId = null) {
    const sql = `SELECT id FROM availability
      WHERE professional_id = ? AND available_date = ?
        AND start_time < ? AND end_time > ?
        ${excludeId ? 'AND id <> ?' : ''}
      LIMIT 1`;
    const params = [professionalId, date, endTime, startTime];
    if (excludeId) params.push(excludeId);
    const rows = await query(sql, params);
    return rows.length > 0;
  }

  static async findById(id) {
    const sql = 'SELECT * FROM availability WHERE id = ?';
    return await queryOne(sql, [id]);
  }

  static async update(id, availabilityData) {
    const fields = [];
    const values = [];

    if (availabilityData.available_date !== undefined) {
      fields.push('available_date = ?');
      values.push(availabilityData.available_date);
    }
    if (availabilityData.start_time !== undefined) {
      fields.push('start_time = ?');
      values.push(availabilityData.start_time);
    }
    if (availabilityData.end_time !== undefined) {
      fields.push('end_time = ?');
      values.push(availabilityData.end_time);
    }
    if (availabilityData.is_available !== undefined) {
      fields.push('is_available = ?');
      values.push(availabilityData.is_available ? 1 : 0);
    }

    if (fields.length === 0) return null;

    values.push(id);
    const sql = `UPDATE availability SET ${fields.join(', ')} WHERE id = ?`;
    await execute(sql, values);
    return await this.findById(id);
  }

  static async delete(id) {
    const sql = 'DELETE FROM availability WHERE id = ?';
    const result = await execute(sql, [id]);
    return result.affectedRows > 0;
  }

  static async deleteByProfessionalId(professionalId) {
    const sql = 'DELETE FROM availability WHERE professional_id = ?';
    const result = await execute(sql, [professionalId]);
    return result.affectedRows > 0;
  }

  static async checkSlotAvailable(professionalId, date, startTime, endTime) {
    const slots = await this.findByDate(professionalId, date);
    // No custom schedule for the date: the booking flow uses the default 09:00–18:00 window.
    if (slots.length === 0) {
      const start = startTime.length === 5 ? startTime + ':00' : startTime;
      const end = endTime.length === 5 ? endTime + ':00' : endTime;
      return start >= '09:00:00' && end <= '18:00:00' && start < end;
    }
    return slots.some((slot) =>
      Number(slot.is_available) === 1 &&
      (slot.start_time <= (startTime.length === 5 ? startTime + ':00' : startTime)) &&
      (slot.end_time >= (endTime.length === 5 ? endTime + ':00' : endTime))
    );
  }
}

export { Availability };