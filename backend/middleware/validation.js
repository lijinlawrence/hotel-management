import { body, param, query, validationResult } from 'express-validator';

// Handle validation errors
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const extractedErrors = errors.array().map(err => ({
      field: err.path,
      message: err.msg,
      value: err.value,
    }));
    
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: extractedErrors,
    });
  }
  
  next();
};

// Common validation rules
export const validateObjectId = (fieldName = 'id') => {
  return param(fieldName)
    .isMongoId()
    .withMessage(`Invalid ${fieldName} format`);
};

export const validateEmail = (fieldName = 'email') => {
  return body(fieldName)
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address');
};

export const validatePassword = (fieldName = 'password') => {
  return body(fieldName)
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number and one special character');
};

export const validatePhone = (fieldName = 'phone') => {
  return body(fieldName)
    .isMobilePhone()
    .withMessage('Please provide a valid phone number');
};

export const validateDate = (fieldName, options = {}) => {
  let validator = body(fieldName).isISO8601().withMessage(`Invalid ${fieldName} format`);
  
  if (options.isFuture) {
    validator = validator.custom(value => {
      if (new Date(value) <= new Date()) {
        throw new Error(`${fieldName} must be in the future`);
      }
      return true;
    });
  }
  
  if (options.isPast) {
    validator = validator.custom(value => {
      if (new Date(value) >= new Date()) {
        throw new Error(`${fieldName} must be in the past`);
      }
      return true;
    });
  }
  
  return validator;
};

export const validateDateRange = (checkInField = 'checkInDate', checkOutField = 'checkOutDate') => {
  return [
    validateDate(checkInField, { isFuture: false }),
    validateDate(checkOutField),
    body(checkOutField).custom((value, { req }) => {
      if (new Date(value) <= new Date(req.body[checkInField])) {
        throw new Error(`${checkOutField} must be after ${checkInField}`);
      }
      return true;
    }),
  ];
};

// Pagination validation
export const validatePagination = () => {
  return [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
  ];
};

// Search validation
export const validateSearch = () => {
  return [
    query('search')
      .optional()
      .isLength({ min: 2, max: 100 })
      .withMessage('Search term must be between 2 and 100 characters')
      .trim()
      .escape(),
  ];
};

// Sort validation
export const validateSort = (allowedFields = []) => {
  return [
    query('sortBy')
      .optional()
      .isIn(allowedFields)
      .withMessage(`Sort field must be one of: ${allowedFields.join(', ')}`),
    query('sortOrder')
      .optional()
      .isIn(['asc', 'desc'])
      .withMessage('Sort order must be asc or desc'),
  ];
};

// Hotel validation rules
export const validateHotel = () => {
  return [
    body('name')
      .notEmpty()
      .withMessage('Hotel name is required')
      .isLength({ max: 100 })
      .withMessage('Hotel name cannot exceed 100 characters')
      .trim(),
    body('description')
      .notEmpty()
      .withMessage('Hotel description is required')
      .isLength({ max: 1000 })
      .withMessage('Description cannot exceed 1000 characters')
      .trim(),
    body('category')
      .isIn(['Budget', 'Economy', 'Mid-Range', 'Upscale', 'Luxury', 'Resort'])
      .withMessage('Invalid hotel category'),
    body('starRating')
      .isInt({ min: 1, max: 5 })
      .withMessage('Star rating must be between 1 and 5'),
    body('totalRooms')
      .isInt({ min: 1 })
      .withMessage('Total rooms must be at least 1'),
    body('address.street')
      .notEmpty()
      .withMessage('Street address is required')
      .trim(),
    body('address.city')
      .notEmpty()
      .withMessage('City is required')
      .trim(),
    body('address.country')
      .notEmpty()
      .withMessage('Country is required')
      .trim(),
    body('contact.phone')
      .notEmpty()
      .withMessage('Phone number is required')
      .trim(),
    validateEmail('contact.email'),
  ];
};

// Room validation rules
export const validateRoom = () => {
  return [
    body('roomNumber')
      .notEmpty()
      .withMessage('Room number is required')
      .isLength({ max: 10 })
      .withMessage('Room number cannot exceed 10 characters')
      .trim(),
    body('roomType')
      .isIn(['Single', 'Double', 'Twin', 'Triple', 'Suite', 'Family', 'Executive', 'Presidential', 'Connecting'])
      .withMessage('Invalid room type'),
    body('bedType')
      .isIn(['Single', 'Double', 'Queen', 'King', 'Twin', 'Sofa Bed', 'Bunk Bed'])
      .withMessage('Invalid bed type'),
    body('bedCount')
      .isInt({ min: 1, max: 10 })
      .withMessage('Bed count must be between 1 and 10'),
    body('maxOccupancy')
      .isInt({ min: 1, max: 20 })
      .withMessage('Maximum occupancy must be between 1 and 20'),
    body('floor')
      .isInt({ min: 0 })
      .withMessage('Floor cannot be negative'),
    body('basePrice')
      .isFloat({ min: 0 })
      .withMessage('Base price cannot be negative'),
  ];
};

// Guest validation rules
export const validateGuest = () => {
  return [
    body('firstName')
      .notEmpty()
      .withMessage('First name is required')
      .isLength({ max: 50 })
      .withMessage('First name cannot exceed 50 characters')
      .trim(),
    body('lastName')
      .notEmpty()
      .withMessage('Last name is required')
      .isLength({ max: 50 })
      .withMessage('Last name cannot exceed 50 characters')
      .trim(),
    validateEmail(),
    validatePhone(),
    body('nationality')
      .notEmpty()
      .withMessage('Nationality is required')
      .trim(),
    body('identification.type')
      .isIn(['Passport', 'Driver License', 'National ID', 'Voter ID', 'Other'])
      .withMessage('Invalid identification type'),
    body('identification.number')
      .notEmpty()
      .withMessage('Identification number is required')
      .trim(),
    body('address.country')
      .notEmpty()
      .withMessage('Country is required')
      .trim(),
  ];
};

// Reservation validation rules
export const validateReservation = () => {
  return [
    validateObjectId('hotel'),
    validateObjectId('room'),
    validateObjectId('guest'),
    ...validateDateRange(),
    body('numberOfGuests.adults')
      .isInt({ min: 1 })
      .withMessage('At least one adult is required'),
    body('numberOfGuests.children')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Number of children cannot be negative'),
    body('source')
      .isIn(['Direct', 'Website', 'Phone', 'Walk-in', 'Travel Agent', 'OTA', 'Corporate', 'Group'])
      .withMessage('Invalid reservation source'),
    body('roomRate.baseRate')
      .isFloat({ min: 0 })
      .withMessage('Base rate cannot be negative'),
  ];
};

// User validation rules
export const validateUser = () => {
  return [
    body('firstName')
      .notEmpty()
      .withMessage('First name is required')
      .isLength({ max: 50 })
      .withMessage('First name cannot exceed 50 characters')
      .trim(),
    body('lastName')
      .notEmpty()
      .withMessage('Last name is required')
      .isLength({ max: 50 })
      .withMessage('Last name cannot exceed 50 characters')
      .trim(),
    validateEmail(),
    validatePassword(),
    validatePhone(),
    body('role')
      .isIn([
        'Super Admin', 'Admin', 'Manager', 'Front Desk', 'Housekeeping',
        'Maintenance', 'Concierge', 'Security', 'Accountant', 'Sales', 'Guest Relations'
      ])
      .withMessage('Invalid role'),
    body('department')
      .isIn([
        'Administration', 'Front Office', 'Housekeeping', 'Maintenance',
        'Food & Beverage', 'Sales & Marketing', 'Accounts', 'Security',
        'Guest Relations', 'IT'
      ])
      .withMessage('Invalid department'),
    body('hireDate')
      .isISO8601()
      .withMessage('Invalid hire date format'),
  ];
};

// Login validation rules
export const validateLogin = () => {
  return [
    validateEmail(),
    body('password')
      .notEmpty()
      .withMessage('Password is required'),
  ];
};