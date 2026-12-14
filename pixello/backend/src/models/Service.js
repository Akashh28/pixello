
import { query, queryOne, execute } from '../config/database.js';

class Service {
  static async create(professionalId, serviceData = {}) {
    const {
      title,
      description,
      hourly_price,
      day_price,
      project_price,
    } = serviceData;

    if (!professionalId) {
      throw new Error('Professional ID is required.');
    }

    if (!title || !String(title).trim()) {
      throw new Error('Service title is required.');
    }

    const normalizePrice = (value) => {
      if (value === undefined || value === null || value === '') {
        return null;
      }

      const price = Number(value);

      if (!Number.isFinite(price) || price < 0) {
        throw new Error('Prices must be valid non-negative numbers.');
      }

      return price;
    };

    const sql = `
      INSERT INTO services
      (professional_id, title, description, hourly_price, day_price, project_price)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    const result = await execute(sql, [
      professionalId,
      String(title).trim(),
      description?.trim() || null,
      normalizePrice(hourly_price),
      normalizePrice(day_price),
      normalizePrice(project_price),
    ]);

    return result.insertId;
  }

  static async findByProfessionalId(professionalId) {
    const sql = `
      SELECT *
      FROM services
      WHERE professional_id = ? AND is_active = 1
      ORDER BY id ASC
    `;
    return await query(sql, [professionalId]);
  }

  static async findAll({ limit = 50, offset = 0 } = {}) {
    const sql = `
      SELECT *
      FROM services
      WHERE is_active = 1
      ORDER BY id DESC
      LIMIT ? OFFSET ?
    `;
    return await query(sql, [limit, offset]);
  }

  static async findById(id) {
    const sql = `
      SELECT *
      FROM services
      WHERE id = ? AND is_active = 1
    `;
    return await queryOne(sql, [id]);
  }

  static async update(id, updates = {}) {
    const fields = [];
    const values = [];

    if (updates.title !== undefined) {
      if (!String(updates.title).trim()) {
        throw new Error('Service title is required.');
      }

      fields.push('title = ?');
      values.push(String(updates.title).trim());
    }

    if (updates.description !== undefined) {
      fields.push('description = ?');
      values.push(updates.description?.trim() || null);
    }

    const normalizePrice = (value) => {
      if (value === undefined || value === null || value === '') {
        return null;
      }

      const price = Number(value);

      if (!Number.isFinite(price) || price < 0) {
        throw new Error('Prices must be valid non-negative numbers.');
      }

      return price;
    };

    for (const field of ['hourly_price', 'day_price', 'project_price']) {
      if (updates[field] !== undefined) {
        fields.push(`${field} = ?`);
        values.push(normalizePrice(updates[field]));
      }
    }

    if (updates.is_active !== undefined) {
      fields.push('is_active = ?');
      values.push(updates.is_active ? 1 : 0);
    }

    if (fields.length === 0) {
      return await this.findById(id);
    }

    values.push(id);

    const sql = `
      UPDATE services
      SET ${fields.join(', ')}
      WHERE id = ?
    `;

    await execute(sql, values);

    return await this.findById(id);
  }

  static async delete(id) {
    const sql = `
      UPDATE services
      SET is_active = 0
      WHERE id = ?
    `;
    const result = await execute(sql, [id]);
    return result.affectedRows > 0;
  }

  static async deleteByProfessionalId(professionalId) {
    const sql = `
      UPDATE services
      SET is_active = 0
      WHERE professional_id = ?
    `;
    const result = await execute(sql, [professionalId]);
    return result.affectedRows > 0;
  }

  static async find({ limit = 50, offset = 0 } = {}) {
    const sql = `
      SELECT *
      FROM services
      WHERE is_active = 1
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `;
    return await query(sql, [limit, offset]);
  }

  static async findByProfessional(professionalId) {
    return await this.findByProfessionalId(professionalId);
  }
}

export { Service };
