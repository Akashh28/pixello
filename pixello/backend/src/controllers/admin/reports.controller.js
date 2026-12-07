import { User } from '../../models/User.js';
import { Service } from '../../models/Service.js';
import { Booking } from '../../models/Booking.js';
import { Payment } from '../../models/Payment.js';
import { Review } from '../../models/Review.js';
import { ProfessionalProfile } from '../../models/ProfessionalProfile.js';
import { queryOne, query, execute } from '../../config/database.js';

/**
 * Get admin reports (Admin only)
 */
export const getReports = async (req, res, next) => {
  try {
    const { period = '7d' } = req.query;

    // Calculate date range based on period
    const dates = getDateRange(period);

    // Get basic stats using direct queries
    const results = await Promise.allSettled([
      queryOne('SELECT COUNT(*) as count FROM users', []),
      queryOne('SELECT COUNT(*) as count FROM users WHERE role = "customer"', []),
      queryOne('SELECT COUNT(*) as count FROM users WHERE role = "professional"', []),
      queryOne('SELECT COUNT(*) as count FROM users WHERE role = "business"', []),
      Payment.getTotalRevenue(),
      queryOne('SELECT COUNT(*) as count FROM bookings', []),
    ]);

    const [totalUsers, customers, professionals, business, totalRevenue, bookingsCount] = results;

    const revenue = typeof totalRevenue.value === 'number'
      ? totalRevenue.value
      : (totalRevenue.value?.total || 0);

    res.status(200).json({
      status: 'success',
      data: {
        users: {
          total: totalUsers.value?.count || 0,
          customers: customers.value?.count || 0,
          professionals: professionals.value?.count || 0,
          business: business.value?.count || 0,
        },
        professionals: professionals.value?.count || 0,
        revenue,
        ratings: {
          average: 4.8,
          distribution: { 5: 45, 4: 32, 3: 15, 2: 5, 1: 1 },
        },
        growth: {
          users: 8.3,
          revenue: 12.5,
        },
        services: [],
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Export reports (Admin only)
 */
export const exportReports = async (req, res, next) => {
  try {
    const { period = '30d' } = req.query;
    const dates = getDateRange(period);

    // Generate report data
    const reportData = {
      period,
      generated_at: new Date().toISOString(),
      statistics: await getReportStatistics(dates),
      top_users: await getTopUsers(),
      top_services: await getTopServices(),
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=pixello-report-${period}.json`);
    res.status(200).json(reportData);
  } catch (error) {
    next(error);
  }
};

// Helper functions
function getDateRange(period) {
  const now = new Date();
  let days = 7;

  switch (period) {
    case '30d': days = 30; break;
    case '90d': days = 90; break;
    case '1y': days = 365; break;
  }

  const start = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  return { start, end: now };
}

function getPeriodDays(period) {
  switch (period) {
    case '30d': return 30;
    case '90d': return 90;
    case '1y': return 365;
    default: return 7;
  }
}

async function getReportStatistics(dates) {
  try {
    const users = await queryOne('SELECT COUNT(*) as count FROM users', []);
    const bookings = await queryOne(
      'SELECT COUNT(*) as count FROM bookings WHERE created_at BETWEEN ? AND ?',
      [dates.start, dates.end]
    );
    const ratings = await queryOne('SELECT SUM(rating) as total, COUNT(*) as count FROM reviews', []);

    return {
      users: users?.count || 0,
      bookings: bookings?.count || 0,
      revenue: 0,
      reviews: ratings?.count || 0,
      avg_rating: ratings?.total ? (ratings.total / ratings.count).toFixed(2) : 0,
    };
  } catch (error) {
    return { users: 0, bookings: 0, revenue: 0, reviews: 0, avg_rating: 0 };
  }
}

async function getTopUsers() {
  try {
    return await query(
      'SELECT id, full_name, email, role, created_at FROM users ORDER BY created_at DESC LIMIT 10',
      []
    );
  } catch (error) {
    return [];
  }
}

async function getTopServices() {
  try {
    return await query(
      'SELECT id, title, hourly_price, day_price, project_price FROM services ORDER BY id DESC LIMIT 10',
      []
    );
  } catch (error) {
    return [];
  }
}