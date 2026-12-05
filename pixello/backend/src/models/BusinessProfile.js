import { query, queryOne, execute } from '../config/database.js';

class BusinessProfile {
  static async create(userId, businessData) {
    const sql = `
      INSERT INTO business_profiles (user_id, business_name, industry, website, gst_number, city)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const result = await execute(sql, [
      userId,
      businessData.business_name,
      businessData.industry || null,
      businessData.website || null,
      businessData.gst_number || null,
      businessData.city || null,
    ]);
    return result.insertId;
  }

  static async findByUserId(userId) {
    const sql = 'SELECT * FROM business_profiles WHERE user_id = ?';
    return await queryOne(sql, [userId]);
  }

  static async update(userId, updates) {
    const fields = [];
    const values = [];

    if (updates.business_name !== undefined) {
      fields.push('business_name = ?');
      values.push(updates.business_name);
    }
    if (updates.industry !== undefined) {
      fields.push('industry = ?');
      values.push(updates.industry);
    }
    if (updates.website !== undefined) {
      fields.push('website = ?');
      values.push(updates.website);
    }
    if (updates.gst_number !== undefined) {
      fields.push('gst_number = ?');
      values.push(updates.gst_number);
    }
    if (updates.city !== undefined) {
      fields.push('city = ?');
      values.push(updates.city);
    }

    if (fields.length === 0) return null;

    values.push(userId);
    const sql = `UPDATE business_profiles SET ${fields.join(', ')} WHERE user_id = ?`;
    await execute(sql, values);
    return await this.findByUserId(userId);
  }

  static async delete(userId) {
    const sql = 'DELETE FROM business_profiles WHERE user_id = ?';
    const result = await execute(sql, [userId]);
    return result.affectedRows > 0;
  }
}

export { BusinessProfile };