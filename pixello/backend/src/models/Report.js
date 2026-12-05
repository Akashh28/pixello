import { query, queryOne, execute } from '../config/database.js';

class Report {
  static async create(reportData) {
    const sql = `
      INSERT INTO reports (reporter_id, target_type, target_id, reason, status)
      VALUES (?, ?, ?, ?, 'open')
    `;
    const result = await execute(sql, [
      reportData.reporter_id,
      reportData.target_type,
      reportData.target_id,
      reportData.reason,
    ]);
    return result.insertId;
  }

  static async findAll({ status = 'open', limit = 50, offset = 0 } = {}) {
    let sql = 'SELECT * FROM reports WHERE 1=1';
    const values = [];

    if (status) {
      sql += ' AND status = ?';
      values.push(status);
    }

    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    values.push(limit, offset);

    return await query(sql, values);
  }

  static async findById(id) {
    const sql = 'SELECT * FROM reports WHERE id = ?';
    return await queryOne(sql, [id]);
  }

  static async updateStatus(id, status, resolvedReason = null) {
    const sql = 'UPDATE reports SET status = ?, resolved_reason = ? WHERE id = ?';
    await execute(sql, [status, resolvedReason, id]);
    return await this.findById(id);
  }

  static async resolve(id, resolvedReason = null) {
    return await this.updateStatus(id, 'resolved', resolvedReason);
  }

  static async dismiss(id) {
    return await this.updateStatus(id, 'dismissed');
  }

  static async delete(id) {
    const sql = 'DELETE FROM reports WHERE id = ?';
    const result = await execute(sql, [id]);
    return result.affectedRows > 0;
  }

  static async getOpenCount() {
    const sql = "SELECT COUNT(*) as count FROM reports WHERE status = 'open'";
    const result = await query(sql);
    return result[0]?.count || 0;
  }

  static async countAll() {
    const sql = 'SELECT COUNT(*) as count FROM reports';
    const result = await query(sql);
    return result[0] || { count: 0 };
  }
}

export { Report };