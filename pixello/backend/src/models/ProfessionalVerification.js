import { query, queryOne, execute } from '../config/database.js';

class ProfessionalVerification {
  static async create(professionalId, documentUrl, notes = null) {
    const sql = `
      INSERT INTO professional_verifications (professional_id, document_url, notes, status)
      VALUES (?, ?, ?, 'pending')
    `;
    const result = await execute(sql, [professionalId, documentUrl, notes]);
    return result.insertId;
  }

  static async findByProfessionalsId(professionalId) {
    const sql = 'SELECT * FROM professional_verifications WHERE professional_id = ? ORDER BY submitted_at DESC';
    return await query(sql, [professionalId]);
  }

  static async findById(id) {
    const sql = 'SELECT * FROM professional_verifications WHERE id = ?';
    return await queryOne(sql, [id]);
  }

  static async updateStatus(id, status, reviewedBy = null, notes = null) {
    const sql = `
      UPDATE professional_verifications
      SET status = ?, reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP, notes = ?
      WHERE id = ?
    `;
    await execute(sql, [status, reviewedBy, notes, id]);
    return await this.findById(id);
  }

  static async approve(id, reviewedBy) {
    return await this.updateStatus(id, 'approved', reviewedBy);
  }

  static async reject(id, reviewedBy, notes = null) {
    return await this.updateStatus(id, 'rejected', reviewedBy, notes);
  }

  static async findByStatus(status, limit = 50, offset = 0) {
    const sql = 'SELECT * FROM professional_verifications WHERE status = ? ORDER BY submitted_at DESC LIMIT ? OFFSET ?';
    return await query(sql, [status, limit, offset]);
  }

  static async getPendingCount() {
    const sql = "SELECT COUNT(*) as count FROM professional_verifications WHERE status = 'pending'";
    const result = await query(sql);
    return result[0]?.count || 0;
  }

  static async delete(id) {
    const sql = 'DELETE FROM professional_verifications WHERE id = ?';
    const result = await execute(sql, [id]);
    return result.affectedRows > 0;
  }

  static async deleteByProfessionalId(professionalId) {
    const sql = 'DELETE FROM professional_verifications WHERE professional_id = ?';
    const result = await execute(sql, [professionalId]);
    return result.affectedRows > 0;
  }
}

export { ProfessionalVerification };