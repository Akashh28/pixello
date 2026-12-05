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

  static async findByProfessionalId(professionalId) {
    const sql = 'SELECT * FROM availability WHERE professional_id = ? ORDER BY available_date ASC';
    return await query(sql, [professionalId]);
  }

  static async findByDate(professionalId, date) {
    const sql = 'SELECT * FROM availability WHERE professional_id = ? AND available_date = ? AND is_available = 1';
    return await queryOne(sql, [professionalId, date]);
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
    // Check if there's any time overlap with existing bookings or unavailable slots
    const sql = `
      SELECT a.id
      FROM availability a
      WHERE a.professional_id = ?
      AND a.available_date = ?
      AND a.is_available = 1
      AND (
        (a.start_time < ? AND a.end_time > ?) OR
        (a.start_time > ? AND a.start_time < ?) OR
        (a.end_time > ? AND a.end_time < ?) OR
        (a.start_time <= ? AND a.end_time >= ?)
      )
    `;
    const result = await query(sql, [professionalId, date, endTime, startTime, startTime, endTime, startTime, endTime, startTime, endTime]);
    return result.length === 0;
  }
}

export { Availability };