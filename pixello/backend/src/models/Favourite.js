import { query, queryOne, execute } from '../config/database.js';

class Favourite {
  static async create(userId, professionalId) {
    const sql = `
      INSERT INTO favourites (user_id, professional_id)
      VALUES (?, ?)
    `;
    const result = await execute(sql, [userId, professionalId]);
    return result.insertId;
  }

  static async findByUser(userId, limit = 50, offset = 0) {
    const sql = `
      SELECT f.*, p.headline as professional_headline, p.city as professional_city,
             pp.rating_avg, pp.review_count, u.avatar_url
      FROM favourites f
      JOIN professional_profiles p ON f.professional_id = p.id
      JOIN users u ON p.user_id = u.id
      WHERE f.user_id = ?
      ORDER BY f.created_at DESC
      LIMIT ? OFFSET ?
    `;
    return await query(sql, [userId, limit, offset]);
  }

  static async exists(userId, professionalId) {
    const sql = 'SELECT id FROM favourites WHERE user_id = ? AND professional_id = ?';
    const result = await queryOne(sql, [userId, professionalId]);
    return !!result;
  }

  static async findById(id) {
    const sql = 'SELECT * FROM favourites WHERE id = ?';
    return await queryOne(sql, [id]);
  }

  static async delete(id) {
    const sql = 'DELETE FROM favourites WHERE id = ?';
    const result = await execute(sql, [id]);
    return result.affectedRows > 0;
  }

  static async deleteByUserAndProfessional(userId, professionalId) {
    const sql = 'DELETE FROM favourites WHERE user_id = ? AND professional_id = ?';
    const result = await execute(sql, [userId, professionalId]);
    return result.affectedRows > 0;
  }

  static async find({ userId, professionalId, limit = 50, offset = 0 } = {}) {
    let sql = `
      SELECT f.*, p.headline as professional_headline, p.city as professional_city,
             pp.rating_avg, pp.review_count, u.avatar_url, u.full_name as professional_name
      FROM favourites f
      JOIN professional_profiles p ON f.professional_id = p.id
      JOIN users u ON p.user_id = u.id
      LEFT JOIN (SELECT professional_id, AVG(rating) as rating_avg, COUNT(*) as review_count
                FROM reviews WHERE is_hidden = 0 GROUP BY professional_id) pp
                ON f.professional_id = pp.professional_id
      WHERE f.user_id = ?
    `;
    const values = [userId];

    if (professionalId) {
      sql += ' AND f.professional_id = ?';
      values.push(professionalId);
    }

    sql += ' ORDER BY f.created_at DESC LIMIT ? OFFSET ?';
    values.push(limit, offset);

    return await query(sql, values);
  }

  static async deleteByUserId(userId) {
    const sql = 'DELETE FROM favourites WHERE user_id = ?';
    const result = await execute(sql, [userId]);
    return result.affectedRows > 0;
  }

  static async getFavouriteCount(professionalId) {
    const sql = 'SELECT COUNT(*) as count FROM favourites WHERE professional_id = ?';
    const result = await query(sql, [professionalId]);
    return result[0]?.count || 0;
  }
}

export { Favourite };