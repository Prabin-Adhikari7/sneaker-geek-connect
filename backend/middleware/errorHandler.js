import { PrismaClientKnownRequestError, PrismaClientValidationError } from '@prisma/client/runtime/library.js';

export const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error for debugging
  console.error('Error:', err);

  // Prisma validation error
  if (err instanceof PrismaClientValidationError) {
    error = {
      message: 'Invalid data provided',
      statusCode: 400
    };
  }

  // Prisma known request errors (P2xxx codes)
  if (err instanceof PrismaClientKnownRequestError) {
    switch (err.code) {
      // Unique constraint failed
      case 'P2002':
        const target = err.meta?.target;
        let message = 'Duplicate entry detected';
        
        if (target && Array.isArray(target)) {
          if (target.includes('email')) {
            message = 'Email address is already in use';
          } else if (target.includes('phone')) {
            message = 'Phone number is already in use';
          } else {
            message = `${target.join(', ')} already exists`;
          }
        }
        
        error = {
          message,
          statusCode: 400
        };
        break;

      // Foreign key constraint failed
      case 'P2003':
        error = {
          message: 'Related record not found',
          statusCode: 400
        };
        break;

      // Record not found
      case 'P2025':
        error = {
          message: 'Record not found',
          statusCode: 404
        };
        break;

      // Record to delete does not exist
      case 'P2016':
        error = {
          message: 'Record to delete does not exist',
          statusCode: 404
        };
        break;

      // Required field missing
      case 'P2012':
        error = {
          message: 'Required field missing',
          statusCode: 400
        };
        break;

      // Database connection error
      case 'P1001':
        error = {
          message: 'Database connection failed',
          statusCode: 503
        };
        break;

      // Timeout error
      case 'P1008':
        error = {
          message: 'Database operation timeout',
          statusCode: 504
        };
        break;

      // Table does not exist
      case 'P1009':
        error = {
          message: 'Database table does not exist',
          statusCode: 500
        };
        break;

      // Access denied
      case 'P1010':
        error = {
          message: 'Database access denied',
          statusCode: 500
        };
        break;

      // Invalid database URL
      case 'P1013':
        error = {
          message: 'Database configuration error',
          statusCode: 500
        };
        break;

      // Too many connections
      case 'P1017':
        error = {
          message: 'Too many database connections',
          statusCode: 503
        };
        break;

      default:
        error = {
          message: `Database error: ${err.message}`,
          statusCode: 500
        };
        break;
    }
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error = {
      message: 'Invalid token',
      statusCode: 401
    };
  }

  if (err.name === 'TokenExpiredError') {
    error = {
      message: 'Token expired',
      statusCode: 401
    };
  }

  if (err.name === 'NotBeforeError') {
    error = {
      message: 'Token not active',
      statusCode: 401
    };
  }

  // Multer errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    error = {
      message: 'File too large',
      statusCode: 400
    };
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    error = {
      message: 'Unexpected file field',
      statusCode: 400
    };
  }

  if (err.code === 'LIMIT_FILE_COUNT') {
    error = {
      message: 'Too many files',
      statusCode: 400
    };
  }

  // Validation errors (express-validator)
  if (err.array && typeof err.array === 'function') {
    const validationErrors = err.array();
    error = {
      message: validationErrors.map(e => e.msg).join(', '),
      statusCode: 400
    };
  }

  // Cast errors (invalid ObjectId format, etc.)
  if (err.name === 'CastError') {
    error = {
      message: 'Invalid ID format',
      statusCode: 400
    };
  }

  // Rate limiting errors
  if (err.status === 429) {
    error = {
      message: 'Too many requests, please try again later',
      statusCode: 429
    };
  }

  // CORS errors
  if (err.message && err.message.includes('CORS')) {
    error = {
      message: 'Cross-origin request blocked',
      statusCode: 403
    };
  }

  // Payment errors (if using payment services)
  if (err.type === 'StripeCardError') {
    error = {
      message: err.message || 'Payment failed',
      statusCode: 400
    };
  }

  if (err.type === 'StripeInvalidRequestError') {
    error = {
      message: 'Invalid payment request',
      statusCode: 400
    };
  }

  // File system errors
  if (err.code === 'ENOENT') {
    error = {
      message: 'File not found',
      statusCode: 404
    };
  }

  if (err.code === 'EACCES') {
    error = {
      message: 'File access denied',
      statusCode: 403
    };
  }

  // Network errors
  if (err.code === 'ENOTFOUND' || err.code === 'ECONNREFUSED') {
    error = {
      message: 'Network error',
      statusCode: 503
    };
  }

  // Send response
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Server Error';

  res.status(statusCode).json({
    success: false,
    error: message,
    // Include error code for debugging in development
    ...(process.env.NODE_ENV === 'development' && {
      stack: err.stack,
      code: err.code,
      details: err.meta
    })
  });
};

// Not found middleware
export const notFound = (req, res, next) => {
  const error = new Error(`Route not found - ${req.originalUrl}`);
  res.status(404).json({
    success: false,
    error: error.message
  });
};

// Async error handler wrapper
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};