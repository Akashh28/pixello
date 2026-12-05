import { query, queryOne, execute } from '../config/database.js';

class CustomerProfile {
  static async create(userId, profileData) {
    const sql = `
      INSERT INTO customer_profiles (user_id, city, latitude, longitude)
      VALUES (?, ?, ?, ?)
    `;
    const result = await execute(sql, [
      userId,
      profileData.city || null,
      profileData.latitude || null,
      profileData.longitude || null,
    ]);
    return result.insertId;
  }

  static async findByUserId(userId) {
    const sql = 'SELECT * FROM customer_profiles WHERE user_id = ?';
    return await queryOne(sql, [userId]);
  }

  static async update(userId, profileData) {
    const fields = [];
    const values = [];

    if (profileData.city !== undefined) {
      fields.push('city = ?');
      values.push(profileData.city);
    }
    if (profileData.latitude !== undefined) {
      fields.push('latitude = ?');
      values.push(profileData.latitude);
    }
    if (profileData.longitude !== undefined) {
      fields.push('longitude = ?');
      values.push(profileData.longitude);
    }

    if (fields.length === 0) return null;

    values.push(userId);
    const sql = `UPDATE customer_profiles SET ${fields.join(', ')} WHERE user_id = ?`;
    await execute(sql, values);
    return await this.findByUserId(userId);
  }

  static async delete(userId) {
    const sql = 'DELETE FROM customer_profiles WHERE user_id = ?';
    const result = await execute(sql, [userId]);
    return result.affectedRows > 0;
  }
}

export { CustomerProfile };