import { query, queryOne, execute } from '../config/database.js';

class Conversation {
  static async create(userAId, userBId, bookingId = null) {
    // Ensure user_a_id is always the smaller id for consistent lookups
    const [userA, userB] = userAId < userBId ? [userAId, userBId] : [userBId, userAId];

    const sql = `
      INSERT INTO conversations (user_a_id, user_b_id, booking_id)
      VALUES (?, ?, ?)
    `;
    const result = await execute(sql, [userA, userB, bookingId]);
    return result.insertId;
  }

  static async findOrCreate(userAId, userBId, bookingId = null) {
    // Find existing conversation
    const [a, b] = userAId < userBId ? [userAId, userBId] : [userBId, userAId];

    const sql = 'SELECT * FROM conversations WHERE user_a_id = ? AND user_b_id = ?';
    let conversation = await queryOne(sql, [a, b]);

    if (!conversation) {
      // Create new conversation
      const result = await execute(sql, [a, b]);
      conversation = {
        id: result.insertId,
        user_a_id: a,
        user_b_id: b,
        booking_id: bookingId,
        updated_at: new Date().toISOString(),
      };
    }

    return conversation;
  }

  static async findById(id) {
    const sql = 'SELECT * FROM conversations WHERE id = ?';
    return await queryOne(sql, [id]);
  }

  static async findByUser(userId) {
    const sql = `
      SELECT c.*, u.full_name as other_user_name, u.avatar_url as other_user_avatar
      FROM conversations c
      JOIN users u ON (c.user_a_id = ? AND c.user_b_id = u.id) OR (c.user_b_id = ? AND c.user_a_id = u.id)
      ORDER BY c.updated_at DESC
    `;
    return await query(sql, [userId, userId]);
  }

  static async findByBookingId(bookingId) {
    const sql = 'SELECT * FROM conversations WHERE booking_id = ?';
    return await queryOne(sql, [bookingId]);
  }

  static async update(id, updateData) {
    const fields = [];
    const values = [];

    if (updateData.booking_id !== undefined) {
      fields.push('booking_id = ?');
      values.push(updateData.booking_id);
    }

    if (fields.length === 0) return null;

    values.push(id);
    const sql = `UPDATE conversations SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
    await execute(sql, values);
    return await this.findById(id);
  }

  static async delete(id) {
    const sql = 'DELETE FROM conversations WHERE id = ?';
    const result = await execute(sql, [id]);
    return result.affectedRows > 0;
  }
}

export { Conversation };