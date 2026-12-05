import { query, queryOne, execute } from '../config/database.js';

class Category {
  static async findAll({ isActive = true } = {}) {
    let sql = 'SELECT * FROM categories';
    const values = [];

    if (isActive !== null) {
      sql += ' WHERE is_active = ?';
      values.push(isActive ? 1 : 0);
    }

    sql += ' ORDER BY name';
    return await query(sql, values);
  }

  static async findBySlug(slug) {
    const sql = 'SELECT * FROM categories WHERE slug = ? AND is_active = 1';
    return await queryOne(sql, [slug]);
  }

  static async findById(id) {
    const sql = 'SELECT * FROM categories WHERE id = ? AND is_active = 1';
    return await queryOne(sql, [id]);
  }

  static async findByIdNoCheck(id) {
    const sql = 'SELECT * FROM categories WHERE id = ?';
    return await queryOne(sql, [id]);
  }

  static async create(categoryData) {
    const sql = `
      INSERT INTO categories (name, slug, description, image_url, is_active)
      VALUES (?, ?, ?, ?, ?)
    `;
    const result = await execute(sql, [
      categoryData.name,
      categoryData.slug || categoryData.name.toLowerCase().replace(/\s+/g, '-'),
      categoryData.description || null,
      categoryData.image_url || null,
      categoryData.is_active !== undefined ? (categoryData.is_active ? 1 : 0) : 1,
    ]);
    return await this.findById(result.insertId);
  }

  static async update(id, updates) {
    const fields = [];
    const values = [];

    if (updates.name !== undefined) {
      fields.push('name = ?');
      values.push(updates.name);
    }
    if (updates.slug !== undefined) {
      fields.push('slug = ?');
      values.push(updates.slug);
    }
    if (updates.description !== undefined) {
      fields.push('description = ?');
      values.push(updates.description);
    }
    if (updates.image_url !== undefined) {
      fields.push('image_url = ?');
      values.push(updates.image_url);
    }
    if (updates.is_active !== undefined) {
      fields.push('is_active = ?');
      values.push(updates.is_active ? 1 : 0);
    }

    if (fields.length === 0) return null;

    values.push(id);
    const sql = `UPDATE categories SET ${fields.join(', ')} WHERE id = ?`;
    await execute(sql, values);
    return await this.findById(id);
  }

  static async delete(id) {
    const sql = 'DELETE FROM categories WHERE id = ?';
    const result = await execute(sql, [id]);
    return result.affectedRows > 0;
  }
}

export { Category };