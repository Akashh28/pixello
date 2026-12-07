import { query, queryOne, execute } from '../config/database.js';

class Conversation {
  static async create(userAId, userBId, bookingId = null) {
    const [a, b] = Number(userAId) < Number(userBId)
      ? [Number(userAId), Number(userBId)]
      : [Number(userBId), Number(userAId)];
    const result = await execute(
      'INSERT INTO conversations (user_a_id, user_b_id, booking_id) VALUES (?, ?, ?)',
      [a, b, bookingId]
    );
    return result.insertId;
  }

  static async findOrCreate(userAId, userBId, bookingId = null) {
    const firstId = Number(userAId);
    const secondId = Number(userBId);
    if (!Number.isSafeInteger(firstId) || !Number.isSafeInteger(secondId) ||
        firstId <= 0 || secondId <= 0 || firstId === secondId) {
      throw new Error('A conversation requires two different valid users.');
    }

    const [a, b] = firstId < secondId ? [firstId, secondId] : [secondId, firstId];
    // The unique user pair makes this safe under concurrent requests.
    const result = await execute(
      'INSERT INTO conversations (user_a_id, user_b_id, booking_id) VALUES (?, ?, ?) ' +
      'ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)',
      [a, b, bookingId]
    );
    return await this.findById(result.insertId);
  }

  static async findById(id) {
    return await queryOne('SELECT * FROM conversations WHERE id = ?', [id]);
  }

  static async findByUser(userId) {
    const sql = `
      SELECT c.*, u.full_name AS other_user_name, u.avatar_url AS other_user_avatar,
             u.role AS other_user_role,
             (SELECT m.body FROM messages m WHERE m.conversation_id = c.id ORDER BY m.sent_at DESC LIMIT 1) AS last_message_content,
             (SELECT m.sender_id FROM messages m WHERE m.conversation_id = c.id ORDER BY m.sent_at DESC LIMIT 1) AS last_message_sender_id,
             (SELECT m.sent_at FROM messages m WHERE m.conversation_id = c.id ORDER BY m.sent_at DESC LIMIT 1) AS last_message_created_at
      FROM conversations c
      JOIN users u ON (c.user_a_id = ? AND c.user_b_id = u.id) OR (c.user_b_id = ? AND c.user_a_id = u.id)
      ORDER BY c.updated_at DESC
    `;
    return await query(sql, [userId, userId]);
  }

  static async findByBookingId(bookingId) {
    return await queryOne('SELECT * FROM conversations WHERE booking_id = ?', [bookingId]);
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
    await execute('UPDATE conversations SET ' + fields.join(', ') + ', updated_at = CURRENT_TIMESTAMP WHERE id = ?', values);
    return await this.findById(id);
  }

  static async delete(id) {
    const result = await execute('DELETE FROM conversations WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

export { Conversation };