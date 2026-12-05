import { query, queryOne, execute } from '../config/database.js';

class Review {
  static async create(reviewData) {
    const sql = `
      INSERT INTO reviews (booking_id, customer_id, professional_id, rating, comment, is_hidden)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const result = await execute(sql, [
      reviewData.booking_id,
      reviewData.customer_id,
      reviewData.professional_id,
      reviewData.rating,
      reviewData.comment || null,
      reviewData.is_hidden || 0,
    ]);
    return result.insertId;
  }

  static async findByProfessionalsId(professionalId) {
    const sql = `
      SELECT r.*, u.full_name as customer_name, u.avatar_url as customer_avatar
      FROM reviews r
      JOIN users u ON r.customer_id = u.id
      WHERE r.professional_id = ?
      ORDER BY r.created_at DESC
    `;
    return await query(sql, [professionalId]);
  }

  static async findByCustomerId(customerId) {
    const sql = `
      SELECT r.*, pp.headline as professional_headline, p.full_name as professional_name
      FROM reviews r
      JOIN professional_profiles pp ON r.professional_id = pp.id
      JOIN users p ON pp.user_id = p.id
      WHERE r.customer_id = ?
      ORDER BY r.created_at DESC
    `;
    return await query(sql, [customerId]);
  }

  static async findByBookingId(bookingId) {
    const sql = 'SELECT * FROM reviews WHERE booking_id = ?';
    return await queryOne(sql, [bookingId]);
  }

  static async findById(id) {
    const sql = `
      SELECT r.*, u.full_name as customer_name, u.avatar_url as customer_avatar,
             pp.headline as professional_headline, p.full_name as professional_name
      FROM reviews r
      JOIN users u ON r.customer_id = u.id
      JOIN professional_profiles pp ON r.professional_id = pp.id
      JOIN users p ON pp.user_id = p.id
      WHERE r.id = ?
    `;
    return await queryOne(sql, [id]);
  }

  static async update(id, reviewData) {
    const fields = [];
    const values = [];

    if (reviewData.rating !== undefined) {
      fields.push('rating = ?');
      values.push(reviewData.rating);
    }
    if (reviewData.comment !== undefined) {
      fields.push('comment = ?');
      values.push(reviewData.comment);
    }
    if (reviewData.is_hidden !== undefined) {
      fields.push('is_hidden = ?');
      values.push(reviewData.is_hidden ? 1 : 0);
    }

    if (fields.length === 0) return null;

    values.push(id);
    const sql = `UPDATE reviews SET ${fields.join(', ')} WHERE id = ?`;
    await execute(sql, values);
    return await this.findById(id);
  }

  static async hide(id, hide = true) {
    const sql = 'UPDATE reviews SET is_hidden = ? WHERE id = ?';
    await execute(sql, [hide ? 1 : 0, id]);
    return await this.findById(id);
  }

  static async delete(id) {
    const sql = 'DELETE FROM reviews WHERE id = ?';
    const result = await execute(sql, [id]);
    return result.affectedRows > 0;
  }

  static async getAverageRating(professionalId) {
    const sql = `
      SELECT AVG(rating) as avg_rating, COUNT(*) as count
      FROM reviews
      WHERE professional_id = ? AND is_hidden = 0
    `;
    const result = await query(sql, [professionalId]);
    return result[0] || { avg_rating: 0, count: 0 };
  }

  static async getRecent(limit = 10) {
    const sql = `
      SELECT r.*, u.full_name as customer_name, pp.headline as professional_headline
      FROM reviews r
      JOIN users u ON r.customer_id = u.id
      JOIN professional_profiles pp ON r.professional_id = pp.id
      WHERE r.is_hidden = 0
      ORDER BY r.created_at DESC
      LIMIT ?
    `;
    return await query(sql, [limit]);
  }
}

export { Review };