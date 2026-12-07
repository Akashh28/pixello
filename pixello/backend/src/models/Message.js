import { query, queryOne, execute } from '../config/database.js';

class Message {
  static async create(messageData) {
    const result = await execute(
      'INSERT INTO messages (conversation_id, sender_id, body, is_read) VALUES (?, ?, ?, ?)',
      [
        messageData.conversation_id,
        messageData.sender_id,
        messageData.body,
        messageData.is_read || 0,
      ]
    );
    return result.insertId;
  }

  static async findByConversationId(conversationId, limit = 50, offset = 0) {
    const sql = `
      SELECT m.*, m.body AS content, m.sent_at AS created_at,
             u.full_name AS sender_name, u.avatar_url AS sender_avatar
      FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE m.conversation_id = ?
      ORDER BY m.sent_at ASC
      LIMIT ? OFFSET ?
    `;
    return await query(sql, [conversationId, limit, offset]);
  }

  static async findById(id) {
    const sql = `
      SELECT m.*, m.body AS content, m.sent_at AS created_at,
             u.full_name AS sender_name, u.avatar_url AS sender_avatar
      FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE m.id = ?
    `;
    return await queryOne(sql, [id]);
  }

  static async markAsRead(messageIds) {
    await execute('UPDATE messages SET is_read = 1 WHERE id IN (?)', [messageIds]);
  }

  static async markConversationAsRead(conversationId, userId) {
    await execute(
      'UPDATE messages SET is_read = 1 WHERE conversation_id = ? AND sender_id != ?',
      [conversationId, userId]
    );
  }

  static async getUnreadCount(conversationId, userId) {
    const result = await query(
      'SELECT COUNT(*) as count FROM messages WHERE conversation_id = ? AND sender_id != ? AND is_read = 0',
      [conversationId, userId]
    );
    return result[0]?.count || 0;
  }

  static async delete(id) {
    const result = await execute('DELETE FROM messages WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  static async deleteByConversationId(conversationId) {
    const result = await execute('DELETE FROM messages WHERE conversation_id = ?', [conversationId]);
    return result.affectedRows > 0;
  }

  static async getRecent(limit = 20) {
    const sql = `
      SELECT m.*, m.body AS content, m.sent_at AS created_at,
             c.user_a_id, c.user_b_id, u.full_name as sender_name
      FROM messages m
      JOIN conversations c ON m.conversation_id = c.id
      JOIN users u ON m.sender_id = u.id
      ORDER BY m.sent_at DESC
      LIMIT ?
    `;
    return await query(sql, [limit]);
  }
}

export { Message };
