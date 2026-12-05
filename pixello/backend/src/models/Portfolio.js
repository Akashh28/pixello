import { query, queryOne, execute } from '../config/database.js';

class Portfolio {
  static async create(professionalId, mediaData) {
    const sql = `
      INSERT INTO portfolios (professional_id, media_type, media_url, title)
      VALUES (?, ?, ?, ?)
    `;
    const result = await execute(sql, [
      professionalId,
      mediaData.media_type,
      mediaData.media_url,
      mediaData.title || null,
    ]);
    return result.insertId;
  }

  static async findByProfessional(professionalId, limit = 50, offset = 0) {
    const sql = `
      SELECT * FROM portfolios
      WHERE professional_id = ?
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `;
    return await query(sql, [professionalId, limit, offset]);
  }

  static async findById(id) {
    const sql = 'SELECT * FROM portfolios WHERE id = ?';
    return await queryOne(sql, [id]);
  }

  static async update(id, updates) {
    const fields = [];
    const values = [];

    if (updates.media_url !== undefined) {
      fields.push('media_url = ?');
      values.push(updates.media_url);
    }
    if (updates.title !== undefined) {
      fields.push('title = ?');
      values.push(updates.title);
    }
    if (updates.media_type !== undefined) {
      fields.push('media_type = ?');
      values.push(updates.media_type);
    }

    if (fields.length === 0) return null;

    values.push(id);
    const sql = `UPDATE portfolios SET ${fields.join(', ')} WHERE id = ?`;
    await execute(sql, values);
    return await this.findById(id);
  }

  static async delete(id) {
    const sql = 'DELETE FROM portfolios WHERE id = ?';
    const result = await execute(sql, [id]);
    return result.affectedRows > 0;
  }

  static async deleteByProfessionalId(professionalId) {
    const sql = 'DELETE FROM portfolios WHERE professional_id = ?';
    const result = await execute(sql, [professionalId]);
    return result.affectedRows > 0;
  }

  static async incrementViews(id) {
    const sql = 'UPDATE portfolios SET views = views + 1 WHERE id = ?';
    await execute(sql, [id]);
  }

  // Alias for findByProfessional
  static async findByProfessionalId(professionalId, limit = 50, offset = 0) {
    return await this.findByProfessional(professionalId, limit, offset);
  }
}

export { Portfolio };