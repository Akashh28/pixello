import { query, queryOne, execute } from '../config/database.js';

class Notification {
  static async create(notificationData) {
    const sql = `
      INSERT INTO notifications (user_id, type, title, body, link, is_read)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const result = await execute(sql, [
      notificationData.user_id,
      notificationData.type,
      notificationData.title,
      notificationData.body || null,
      notificationData.link || null,
      notificationData.is_read || 0,
    ]);
    return result.insertId;
  }

  static async createBookingNotification(userId, bookingId, status) {
    const types = {
      pending: { title: 'New Booking Request', body: 'You have a new booking request.' },
      accepted: { title: 'Booking Accepted', body: 'Your booking has been accepted.' },
      rejected: { title: 'Booking Rejected', body: 'Your booking has been rejected.' },
      confirmed: { title: 'Booking Confirmed', body: 'Your booking is now confirmed.' },
      in_progress: { title: 'Work started', body: 'The professional has started working on your booking.' },
      completed: { title: 'Booking Completed', body: 'Your booking has been completed.' },
      cancelled: { title: 'Booking Cancelled', body: 'Your booking has been cancelled.' },
    };

    const notification = types[status] || types.pending;

    return await this.create({
      user_id: userId,
      type: 'booking_status',
      title: notification.title,
      body: notification.body,
      link: `/bookings/${bookingId}`,
    });
  }

  static async findByUserId(userId, limit = 50, offset = 0, unreadOnly = false) {
    let sql = 'SELECT * FROM notifications WHERE user_id = ?';
    const values = [userId];

    if (unreadOnly) {
      sql += ' AND is_read = 0';
    }

    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    values.push(limit, offset);

    return await query(sql, values);
  }

  static async findById(id) {
    const sql = 'SELECT * FROM notifications WHERE id = ?';
    return await queryOne(sql, [id]);
  }

  static async markAsRead(id) {
    const sql = 'UPDATE notifications SET is_read = 1 WHERE id = ?';
    await execute(sql, [id]);
    return await this.findById(id);
  }

  static async markAllAsRead(userId) {
    const sql = 'UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0';
    await execute(sql, [userId]);
  }

  static async getUnreadCount(userId) {
    const sql = 'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0';
    const result = await query(sql, [userId]);
    return result[0]?.count || 0;
  }

  static async delete(id) {
    const sql = 'DELETE FROM notifications WHERE id = ?';
    const result = await execute(sql, [id]);
    return result.affectedRows > 0;
  }

  static async deleteByUserId(userId) {
    const sql = 'DELETE FROM notifications WHERE user_id = ?';
    const result = await execute(sql, [userId]);
    return result.affectedRows > 0;
  }

  static async getRecent(limit = 10) {
    const sql = `
      SELECT n.*, u.full_name as sender_name
      FROM notifications n
      JOIN users u ON n.user_id = u.id
      ORDER BY n.created_at DESC
      LIMIT ?
    `;
    return await query(sql, [limit]);
  }
}

export { Notification };