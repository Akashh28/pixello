import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { Booking } from './Booking.js';
import { Availability } from './Availability.js';
import { Payment } from './Payment.js';
import { execute, pool } from '../config/database.js';

const enabled = process.env.RUN_DB_INTEGRATION_TESTS === '1';
let customerId;
let professionalUserId;
let professionalId;
let categoryId;

test('booking creation stores a payment atomically and enforces availability/conflicts', {
  skip: !enabled,
}, async () => {
  const suffix = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  const categoryResult = await execute(
    'INSERT INTO categories (name, slug, description, is_active) VALUES (?, ?, ?, 1)',
    [`Integration ${suffix}`, `integration-${suffix}`, 'Temporary integration test category']
  );
  categoryId = categoryResult.insertId;

  const customerResult = await execute(
    'INSERT INTO users (email, password_hash, full_name, role, is_active) VALUES (?, ?, ?, ?, 1)',
    [`customer-${suffix}@example.test`, 'test-hash', 'Integration Customer', 'customer']
  );
  customerId = customerResult.insertId;

  const professionalResult = await execute(
    'INSERT INTO users (email, password_hash, full_name, role, is_active) VALUES (?, ?, ?, ?, 1)',
    [`professional-${suffix}@example.test`, 'test-hash', 'Integration Professional', 'professional']
  );
  professionalUserId = professionalResult.insertId;

  const profileResult = await execute(
    'INSERT INTO professional_profiles (user_id, category_id, city, starting_price) VALUES (?, ?, ?, ?)',
    [professionalUserId, categoryId, 'Bengaluru', 100]
  );
  professionalId = profileResult.insertId;

  const serviceResult = await execute(
    'INSERT INTO services (professional_id, title, hourly_price, is_active) VALUES (?, ?, ?, 1)',
    [professionalId, 'Integration Test Service', 100]
  );
  const serviceId = serviceResult.insertId;

  const firstDate = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
  const firstBookingId = await Booking.createWithConflictCheck({
    customer_id: customerId,
    professional_id: professionalId,
    service_id: serviceId,
    booking_type: 'hourly',
    booking_date: firstDate,
    start_time: '10:00',
    end_time: '11:00',
    total_amount: 100,
  });

  const payment = await Payment.findByBookingId(firstBookingId);
  assert.ok(payment, 'a pending payment row should be created with the booking');
  assert.equal(payment.status, 'pending');
  assert.equal(Number(payment.amount), 100);
  assert.match(payment.transaction_ref, /^txn_/);

  await assert.rejects(
    Booking.createWithConflictCheck({
      customer_id: customerId,
      professional_id: professionalId,
      service_id: serviceId,
      booking_type: 'hourly',
      booking_date: firstDate,
      start_time: '10:30',
      end_time: '11:30',
      total_amount: 100,
    }),
    (error) => error.statusCode === 409
  );

  const secondDate = new Date(Date.now() + 4 * 86400000).toISOString().slice(0, 10);
  await Availability.create(professionalId, {
    available_date: secondDate,
    start_time: '13:00:00',
    end_time: '14:00:00',
    is_available: true,
  });

  await assert.rejects(
    Booking.createWithConflictCheck({
      customer_id: customerId,
      professional_id: professionalId,
      service_id: serviceId,
      booking_type: 'hourly',
      booking_date: secondDate,
      start_time: '09:00',
      end_time: '10:00',
      total_amount: 100,
    }),
    (error) => error.statusCode === 409
  );

  const secondBookingId = await Booking.createWithConflictCheck({
    customer_id: customerId,
    professional_id: professionalId,
    service_id: serviceId,
    booking_type: 'hourly',
    booking_date: secondDate,
    start_time: '13:00',
    end_time: '14:00',
    total_amount: 100,
  });
  assert.ok(secondBookingId);
});

after(async () => {
  if (!enabled) return;
  try {
    if (customerId) await execute('DELETE FROM bookings WHERE customer_id = ?', [customerId]);
    if (professionalId) await execute('DELETE FROM availability WHERE professional_id = ?', [professionalId]);
    if (professionalId) await execute('DELETE FROM professional_profiles WHERE id = ?', [professionalId]);
    if (customerId) await execute('DELETE FROM users WHERE id = ?', [customerId]);
    if (professionalUserId) await execute('DELETE FROM users WHERE id = ?', [professionalUserId]);
    if (categoryId) await execute('DELETE FROM categories WHERE id = ?', [categoryId]);
  } finally {
    await pool.end();
  }
});
