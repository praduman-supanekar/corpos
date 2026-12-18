import { error } from '../utils/apiResponse.js';

export const errorHandler = (err, req, res, _next) => {
  console.error(err.stack || err.message);
  if (err.name === 'ValidationError') {
    return error(res, err.message, 400);
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return error(res, `${field} already exists`, 409);
  }
  if (err.name === 'CastError') {
    return error(res, 'Invalid ID format', 400);
  }
  return error(res, err.message || 'Internal server error', err.statusCode || 500);
};

export const notFound = (req, res) => {
  error(res, `Route ${req.originalUrl} not found`, 404);
};
