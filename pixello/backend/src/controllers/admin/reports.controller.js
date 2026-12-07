import { queryOne, query } from '../../config/database.js';

export const getReports = async (req, res, next) => {
  try {
    const { period = '7d' } = req.query;
    const { start, end } = getDateRange(period);
    const duration = end.getTime() - start.getTime();
    const previousStart = new Date(start.getTime() - duration);

    const [
      totalUsers,
      customers,
      professionals,
      business,
      currentRevenue,
      currentBookings,
      previousUsers,
      currentUsers,
      previousRevenue,
      averageRating,
      reviewRows,
      services,
    ] = await Promise.all([
      queryOne('SELECT COUNT(*) AS count FROM users'),
      queryOne('SELECT COUNT(*) AS count FROM users WHERE role = ?', ['customer']),
      queryOne('SELECT COUNT(*) AS count FROM users WHERE role = ?', ['professional']),
      queryOne('SELECT COUNT(*) AS count FROM users WHERE role = ?', ['business']),
      queryOne("SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE status = 'success' AND paid_at BETWEEN ? AND ?", [start, end]),
      queryOne('SELECT COUNT(*) AS count FROM bookings WHERE created_at BETWEEN ? AND ?', [start, end]),
      queryOne('SELECT COUNT(*) AS count FROM users WHERE created_at BETWEEN ? AND ?', [previousStart, start]),
      queryOne('SELECT COUNT(*) AS count FROM users WHERE created_at BETWEEN ? AND ?', [start, end]),
      queryOne("SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE status = 'success' AND paid_at BETWEEN ? AND ?", [previousStart, start]),
      queryOne('SELECT COALESCE(AVG(rating), 0) AS average, COUNT(*) AS count FROM reviews WHERE is_hidden = 0'),
      query('SELECT rating, COUNT(*) AS count FROM reviews WHERE is_hidden = 0 GROUP BY rating'),
      query(
        `SELECT s.id, s.title AS name,
                (SELECT COUNT(*) FROM bookings b
                 WHERE b.service_id = s.id AND b.created_at BETWEEN ? AND ?) AS bookings,
                (SELECT COALESCE(SUM(pay.amount), 0)
                 FROM bookings b JOIN payments pay ON pay.booking_id = b.id
                 WHERE b.service_id = s.id AND b.created_at BETWEEN ? AND ? AND pay.status = 'success') AS revenue,
                (SELECT COALESCE(AVG(r.rating), 0)
                 FROM reviews r JOIN bookings b ON b.id = r.booking_id
                 WHERE b.service_id = s.id AND r.is_hidden = 0) AS rating
         FROM services s
         WHERE s.is_active = 1
         ORDER BY bookings DESC, revenue DESC
         LIMIT 10`,
        [start, end, start, end]
      ),
    ]);

    const revenueGrowth = calculateGrowth(Number(currentRevenue?.total || 0), Number(previousRevenue?.total || 0));
    const userGrowth = calculateGrowth(Number(currentUsers?.count || 0), Number(previousUsers?.count || 0));
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    reviewRows.forEach((row) => { distribution[row.rating] = Number(row.count); });

    return res.status(200).json({
      status: 'success',
      data: {
        users: {
          total: Number(totalUsers?.count || 0),
          customers: Number(customers?.count || 0),
          professionals: Number(professionals?.count || 0),
          business: Number(business?.count || 0),
        },
        professionals: Number(professionals?.count || 0),
        revenue: Number(currentRevenue?.total || 0),
        bookings: Number(currentBookings?.count || 0),
        ratings: {
          average: Number(averageRating?.average || 0),
          count: Number(averageRating?.count || 0),
          distribution,
        },
        growth: {
          users: userGrowth,
          revenue: revenueGrowth,
        },
        services,
        period,
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const exportReports = async (req, res, next) => {
  try {
    const { period = '30d' } = req.query;
    const { start, end } = getDateRange(period);
    const reportData = {
      period,
      generated_at: new Date().toISOString(),
      statistics: await getReportStatistics(start, end),
      top_users: await getTopUsers(),
      top_services: await getTopServices(),
    };

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename=pixello-report-${period}.json`);
    return res.status(200).json(reportData);
  } catch (error) {
    return next(error);
  }
};

function getDateRange(period) {
  const now = new Date();
  const daysByPeriod = { '7d': 7, '30d': 30, '90d': 90, '1y': 365 };
  const days = daysByPeriod[period] || 7;
  return { start: new Date(now.getTime() - days * 86400000), end: now };
}

function calculateGrowth(current, previous) {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Number((((current - previous) / previous) * 100).toFixed(1));
}

async function getReportStatistics(start, end) {
  const [users, bookings, revenue, ratings] = await Promise.all([
    queryOne('SELECT COUNT(*) AS count FROM users'),
    queryOne('SELECT COUNT(*) AS count FROM bookings WHERE created_at BETWEEN ? AND ?', [start, end]),
    queryOne("SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE status = 'success' AND paid_at BETWEEN ? AND ?", [start, end]),
    queryOne('SELECT COALESCE(AVG(rating), 0) AS average, COUNT(*) AS count FROM reviews WHERE is_hidden = 0'),
  ]);

  return {
    users: Number(users?.count || 0),
    bookings: Number(bookings?.count || 0),
    revenue: Number(revenue?.total || 0),
    reviews: Number(ratings?.count || 0),
    avg_rating: Number(ratings?.average || 0),
  };
}

async function getTopUsers() {
  return await query(
    'SELECT id, full_name, email, role, created_at FROM users ORDER BY created_at DESC LIMIT 10'
  );
}

async function getTopServices() {
  return await query(
    'SELECT id, title, hourly_price, day_price, project_price FROM services WHERE is_active = 1 ORDER BY id DESC LIMIT 10'
  );
}
