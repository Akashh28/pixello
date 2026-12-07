import { query, queryOne, execute } from '../config/database.js';

class Payment {
  static async create(bookingId, paymentData) {
    const transactionRef = `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const sql = `
      INSERT INTO payments (booking_id, amount, method, status, transaction_ref)
      VALUES (?, ?, ?, ?, ?)
    `;
    const result = await execute(sql, [
      bookingId,
      paymentData.amount,
      paymentData.method,
      paymentData.status || 'pending',
      transactionRef,
    ]);
    return result.insertId;
  }

  static async createSimulated(bookingId, amount, method = 'card') {
    const transactionRef = `sim_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const sql = `
      INSERT INTO payments (booking_id, amount, method, status, transaction_ref)
      VALUES (?, ?, ?, ?, ?)
    `;
    const result = await execute(sql, [bookingId, amount, method, 'success', transactionRef]);
    return {
      id: result.insertId,
      booking_id: bookingId,
      amount,
      method,
      status: 'success',
      transaction_ref: transactionRef,
    };
  }

  static async findByBookingId(bookingId) {
    const sql = 'SELECT * FROM payments WHERE booking_id = ?';
    return await queryOne(sql, [bookingId]);
  }

  static async findById(id) {
    const sql = 'SELECT * FROM payments WHERE id = ?';
    return await queryOne(sql, [id]);
  }

  static async findByTransactionRef(transactionRef) {
    const sql = 'SELECT * FROM payments WHERE transaction_ref = ?';
    return await queryOne(sql, [transactionRef]);
  }

  static async completeSimulatedByBookingId(bookingId, method = 'card') {\n    const sql = 'UPDATE payments SET status = ?, method = ?, paid_at = CURRENT_TIMESTAMP WHERE booking_id = ? AND status = ?';\n    await execute(sql, ['success', method, bookingId, 'pending']);\n    return await this.findByBookingId(bookingId);\n  }\n\n  static async updateStatus(id, status, paidAt = null) {
    const sql = 'UPDATE payments SET status = ?, paid_at = ? WHERE id = ?';
    await execute(sql, [status, paidAt || new Date().toISOString(), id]);
    return await this.findById(id);
  }

  static async refund(id) {
    const sql = 'UPDATE payments SET status = ? WHERE id = ?';
    await execute(sql, ['refunded', id]);
    return await this.findById(id);
  }

  static async findAll({ limit = 50, offset = 0 } = {}) {
    const sql = 'SELECT * FROM payments ORDER BY id DESC LIMIT ? OFFSET ?';
    return await query(sql, [limit, offset]);
  }

  static async findByStatus(status, limit = 50, offset = 0) {
    const sql = 'SELECT * FROM payments WHERE status = ? ORDER BY id DESC LIMIT ? OFFSET ?';
    return await query(sql, [status, limit, offset]);
  }

  static async delete(id) {
    const sql = 'DELETE FROM payments WHERE id = ?';
    const result = await execute(sql, [id]);
    return result.affectedRows > 0;
  }

  static async getTotalRevenue(periodDays = null) {
    let sql = `
      SELECT COALESCE(SUM(amount), 0) as total
      FROM payments
      WHERE status = 'success'
    `;
    const params = [];

    if (periodDays !== null) {
      sql += ` AND paid_at >= DATE_SUB(NOW(), INTERVAL ? DAY)`;
      params.push(periodDays);
    }

    const result = await query(sql, params);
    return result[0]?.total || 0;
  }

  static async getRevenueByMonth(year, month) {
    const sql = `
      SELECT COALESCE(SUM(amount), 0) as total
      FROM payments
      WHERE status = 'success'
      AND YEAR(paid_at) = ?
      AND MONTH(paid_at) = ?
    `;
    const result = await query(sql, [year, month]);
    return result[0]?.total || 0;
  }
}

export { Payment };