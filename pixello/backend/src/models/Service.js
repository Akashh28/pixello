import { query, queryOne, execute } from '../config/database.js';

class Service {
  static async create(professionalId, serviceData) {
    const sql = `
      INSERT INTO services (professional_id, title, description, hourly_price, day_price, project_price)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const result = await execute(sql, [
      professionalId,
      serviceData.title,
      serviceData.description || null,
      serviceData.hourly_price || null,
      serviceData.day_price || null,
      serviceData.project_price || null,
    ]);
    return result.insertId;
  }

  static async findByProfessionalId(professionalId) {
    const sql = 'SELECT * FROM services WHERE professional_id = ? AND is_active = 1 ORDER BY created_at ASC';
    return await query(sql, [professionalId]);
  }

  static async findAll({ limit = 50, offset = 0 } = {}) {
    const sql = 'SELECT * FROM services WHERE is_active = 1 ORDER BY created_at DESC LIMIT ? OFFSET ?';
    return await query(sql, [limit, offset]);
  }

  static async findById(id) {
    const sql = 'SELECT * FROM services WHERE id = ? AND is_active = 1';
    return await queryOne(sql, [id]);
  }

  static async update(id, updates) {
    const fields = [];
    const values = [];

    if (updates.title !== undefined) {
      fields.push('title = ?');
      values.push(updates.title);
    }
    if (updates.description !== undefined) {
      fields.push('description = ?');
      values.push(updates.description);
    }
    if (updates.hourly_price !== undefined) {
      fields.push('hourly_price = ?');
      values.push(updates.hourly_price);
    }
    if (updates.day_price !== undefined) {
      fields.push('day_price = ?');
      values.push(updates.day_price);
    }
    if (updates.project_price !== undefined) {
      fields.push('project_price = ?');
      values.push(updates.project_price);
    }
    if (updates.is_active !== undefined) {
      fields.push('is_active = ?');
      values.push(updates.is_active ? 1 : 0);
    }

    if (fields.length === 0) return null;

    values.push(id);
    const sql = `UPDATE services SET ${fields.join(', ')} WHERE id = ?`;
    await execute(sql, values);
    return await this.findById(id);
  }

  static async delete(id) {
    // Soft delete
    const sql = 'UPDATE services SET is_active = 0 WHERE id = ?';
    const result = await execute(sql, [id]);
    return result.affectedRows > 0;
  }

  static async deleteByProfessionalId(professionalId) {
    // Soft delete all services for a professional
    const sql = 'UPDATE services SET is_active = 0 WHERE professional_id = ?';
    const result = await execute(sql, [professionalId]);
    return result.affectedRows > 0;
  }

  static async find({ limit = 50, offset = 0 } = {}) {
    const sql = 'SELECT * FROM services WHERE is_active = 1 ORDER BY created_at DESC LIMIT ? OFFSET ?';
    return await query(sql, [limit, offset]);
  }

  // Alias for findByProfessionalId
  static async findByProfessional(professionalId) {
    return await this.findByProfessionalId(professionalId);
  }
}

export { Service };