import { body, param, query } from 'express-validator';

// Auth validation
const authValidation = {
  register: [
    body('email')
      .isEmail()
      .withMessage('Please provide a valid email address')
      .normalizeEmail(),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters long'),
    body('full_name')
      .trim()
      .isLength({ min: 2, max: 120 })
      .withMessage('Full name must be between 2 and 120 characters'),
    body('role')
      .isIn(['customer', 'professional', 'business'])
      .withMessage('Role must be customer, professional, or business'),
    body('phone')
      .optional()
      .isMobilePhone()
      .withMessage('Please provide a valid phone number'),
  ],

  login: [
    body('email')
      .isEmail()
      .withMessage('Please provide a valid email address'),
    body('password')
      .exists()
      .withMessage('Password is required'),
  ],
};

// Users validation
const usersValidation = {
  updateProfile: [
    body('full_name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 120 })
      .withMessage('Full name must be between 2 and 120 characters'),
    body('phone')
      .optional()
      .isMobilePhone()
      .withMessage('Please provide a valid phone number'),
  ],
};

// Professionals validation
const professionalsValidation = {
  createProfile: [
    body('category_id')
      .exists()
      .withMessage('Category ID is required')
      .isInt({ min: 1 })
      .withMessage('Category ID must be a positive integer'),
    body('headline')
      .optional()
      .trim()
      .isLength({ max: 150 })
      .withMessage('Headline must be less than 150 characters'),
    body('bio')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Bio must be less than 1000 characters'),
    body('city')
      .trim()
      .isLength({ min: 1, max: 80 })
      .withMessage('City is required and must be less than 80 characters'),
    body('years_experience')
      .optional()
      .isInt({ min: 0, max: 50 })
      .withMessage('Years of experience must be between 0 and 50'),
    body('starting_price')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Starting price must be a positive number'),
  ],

  updateProfile: [
    body('headline')
      .optional()
      .trim()
      .isLength({ max: 150 })
      .withMessage('Headline must be less than 150 characters'),
    body('bio')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Bio must be less than 1000 characters'),
    body('city')
      .optional()
      .trim()
      .isLength({ max: 80 })
      .withMessage('City must be less than 80 characters'),
    body('years_experience')
      .optional()
      .isInt({ min: 0, max: 50 })
      .withMessage('Years of experience must be between 0 and 50'),
    body('starting_price')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Starting price must be a positive number'),
  ],
};

// Categories validation
const categoriesValidation = {
  id: [
    param('id')
      .isInt({ min: 1 })
      .withMessage('Category ID must be a positive integer'),
  ],
};

// Services validation
const servicesValidation = {
  id: [
    param('id')
      .isInt({ min: 1 })
      .withMessage('Service ID must be a positive integer'),
  ],

  professionalId: [
    param('professionalId')
      .isInt({ min: 1 })
      .withMessage('Professional ID must be a positive integer'),
  ],

  createService: [
    body('title')
      .trim()
      .isLength({ min: 1, max: 150 })
      .withMessage('Title is required and must be less than 150 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 2000 })
      .withMessage('Description must be less than 2000 characters'),
    body('hourly_price')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Hourly price must be a positive number'),
    body('day_price')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Day price must be a positive number'),
    body('project_price')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Project price must be a positive number'),
  ],
};

// Bookings validation
const bookingsValidation = {
  id: [
    param('id')
      .isInt({ min: 1 })
      .withMessage('Booking ID must be a positive integer'),
  ],

  createBooking: [
    body('professional_id')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Professional ID must be a positive integer'),
    body('service_id')
      .exists()
      .withMessage('Service ID is required')
      .isInt({ min: 1 })
      .withMessage('Service ID must be a positive integer'),
    body('booking_type')
      .isIn(['hourly', 'full_day', 'project'])
      .withMessage('Booking type must be hourly, full_day, or project'),
    body('booking_date')
      .exists()
      .withMessage('Booking date is required')
      .isDate({ format: 'YYYY-MM-DD', strictMode: true })
      .withMessage('Booking date must be a valid date in YYYY-MM-DD format'),
    body('start_time')
      .if(body('booking_type').equals('hourly'))
      .exists()
      .withMessage('Start time is required for hourly bookings')
      .isTime()
      .withMessage('Please provide a valid start time'),
    body('end_time')
      .if(body('booking_type').equals('hourly'))
      .exists()
      .withMessage('End time is required for hourly bookings')
      .isTime()
      .withMessage('Please provide a valid end time'),
    body('location')
      .optional()
      .trim()
      .isLength({ max: 255 })
      .withMessage('Location must be less than 255 characters'),
    body('notes')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Notes must be less than 1000 characters'),
  ],

  updateStatus: [
    param('id')
      .isInt({ min: 1 })
      .withMessage('Booking ID must be a positive integer'),
    body('status')
      .isIn(['pending', 'accepted', 'rejected', 'confirmed', 'in_progress', 'completed', 'cancelled'])
      .withMessage('Invalid booking status'),
  ],
};

// Reviews validation
const reviewsValidation = {
  id: [
    param('id')
      .isInt({ min: 1 })
      .withMessage('Review ID must be a positive integer'),
  ],

  updateReview: [
    body('rating')
      .optional()
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5'),
    body('comment')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Comment must be less than 1000 characters'),
  ],

  createReview: [
    body('booking_id')
      .exists()
      .withMessage('Booking ID is required')
      .isInt({ min: 1 })
      .withMessage('Booking ID must be a positive integer'),
    body('rating')
      .exists()
      .withMessage('Rating is required')
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5'),
    body('comment')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Comment must be less than 1000 characters'),
  ],
};

export {
  authValidation,
  usersValidation,
  professionalsValidation,
  categoriesValidation,
  servicesValidation,
  bookingsValidation,
  reviewsValidation,
};