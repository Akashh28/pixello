import { Report } from '../models/index.js';

export const createReport = async (req, res, next) => {
  try {
    const reporterId = req.user.id;
    const { target_type, target_id, reason } = req.body;

    if (!target_type || !target_id || !reason) {
      return res.status(400).json({
        success: false,
        message: 'target_type, target_id, and reason are required',
      });
    }

    const reportId = await Report.create({
      reporter_id: reporterId,
      target_type,
      target_id,
      reason,
    });

    res.status(201).json({
      success: true,
      message: 'Report submitted successfully',
      data: { id: reportId },
    });
  } catch (error) {
    next(error);
  }
};

export const getReports = async (req, res, next) => {
  try {
    const { status = 'open', limit = 50, offset = 0 } = req.query;

    // Only admins can view all reports
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const reports = await Report.findAll({
      status,
      limit: parseInt(limit),
      offset: parseInt(offset),
    });

    res.json({
      success: true,
      data: reports,
    });
  } catch (error) {
    next(error);
  }
};

export const getReportById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const report = await Report.findById(parseInt(id));

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found',
      });
    }

    // Only admins can view reports
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    res.json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

export const updateReportStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, resolved_reason } = req.body;

    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const report = await Report.findById(parseInt(id));

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found',
      });
    }

    const validStatuses = ['open', 'reviewing', 'resolved', 'dismissed'];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    let updatedReport;
    if (status === 'resolved') {
      updatedReport = await Report.resolve(parseInt(id), resolved_reason);
    } else if (status === 'dismissed') {
      updatedReport = await Report.dismiss(parseInt(id));
    } else if (status) {
      updatedReport = await Report.updateStatus(parseInt(id), status, req.user.id, resolved_reason);
    } else {
      updatedReport = await Report.updateStatus(parseInt(id), 'reviewing', req.user.id, resolved_reason);
    }

    res.json({
      success: true,
      message: 'Report status updated',
      data: updatedReport,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteReport = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const report = await Report.findById(parseInt(id));

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found',
      });
    }

    const deleted = await Report.delete(parseInt(id));

    if (deleted) {
      res.json({
        success: true,
        message: 'Report deleted',
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to delete report',
      });
    }
  } catch (error) {
    next(error);
  }
};

export const getReportStats = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const openCount = await Report.getOpenCount();
    const totalCount = await Report.countAll ? await Report.countAll() : { count: openCount };

    res.json({
      success: true,
      data: {
        open_count: openCount,
        total_count: totalCount.count || openCount,
      },
    });
  } catch (error) {
    next(error);
  }
};