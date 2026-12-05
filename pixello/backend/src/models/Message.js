import { query, queryOne, execute } from '../config/database.js';

class Message {
  static async create(messageData) {
    const sql = `
      INSERT INTO messages (conversation_id, sender_id, body, is_read)
      VALUES (?, ?, ?, ?)
    `;
    const result = await execute(sql, [
      messageData.conversation_id,
      messageData.sender_id,
      messageData.body,
      messageData.is_read || 0,
    ]);
    return result.insertId;
  }

  static async findByConversationId(conversationId, limit = 50, offset = 0) {
    const sql = `
      SELECT m.*, u.full_name as sender_name, u.avatar_url as sender_avatar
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
      SELECT m.*, u.full_name as sender_name, u.avatar_url as sender_avatar
      FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE m.id = ?
    `;
    return await queryOne(sql, [id]);
  }

  static async markAsRead(messageIds) {
    const sql = `UPDATE messages SET is_read = 1 WHERE id IN (?)`;
    await execute(sql, [messageIds]);
  }

  static async markConversationAsRead(conversationId, userId) {
    const sql = `UPDATE messages SET is_read = 1 WHERE conversation_id = ? AND sender_id != ?`;
    await execute(sql, [conversationId, userId]);
  }

  static async getUnreadCount(conversationId, userId) {
    const sql = 'SELECT COUNT(*) as count FROM messages WHERE conversation_id = ? AND sender_id != ? AND is_read = 0';
    const result = await query(sql, [conversationId, userId]);
    return result[0]?.count || 0;
  }

  static async delete(id) {
    const sql = 'DELETE FROM messages WHERE id = ?';
    const result = await execute(sql, [id]);
    return result.affectedRows > 0;
  }

  static async deleteByConversationId(conversationId) {
    const sql = 'DELETE FROM messages WHERE conversation_id = ?';
    const result = await execute(sql, [conversationId]);
    return result.affectedRows > 0;
  }

  static async getRecent(limit = 20) {
    const sql = `
      SELECT m.*, c.user_a_id, c.user_b_id, u.full_name as sender_name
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