import AppError from './../utils/AppError.js';

const handleCastErrorDB = (err) => new AppError(`Invalid ${err.path}: ${err.value}.`, 400);
const handleJWTError = () => new AppError('Invalid token, please log in again.', 401);
const handleJWTExpiredError = () => new AppError('Token expired, please retry.', 401);
const handleDuplicateFieldsDB = (err) => {
  const value = err.keyValue ? Object.values(err.keyValue).join(', ') : 'unknown field';
  return new AppError(`Duplicate field value: ${value}. Please use another value!`, 400);
};
const handleValidationErrorDB = (err) => {
  const errors = Object.values(err.errors).map((el) => el.message);
  return new AppError(`Invalid input data. ${errors.join('. ')}`, 400);
};
const handleAutiliaErrors = (err) => {
  if (err.code === 'AUTILIA_SPECIFIC_ERROR') {
    return new AppError('Autilia-specific error occurred.', 400);
  }
  return err;
};

const sendErrorDev = (err, res) => {
  res.status(err.statusCode || 500).json({
    status: err.status || 'error',
    error: err,
    
    stack: err.stack,
  });
};

const sendErrorProd = (err, res) => {
  res.status(err.statusCode || 500).json({
    status: err.status || 'error',
    message: err.message || 'An error occurred.',
  });
};

const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  if (process.env.NODE_ENV === 'development') {
    let error = { ...err, message: err.message };


    if (error.name === 'CastError') error = handleCastErrorDB(error);
    if (error.code === 11000) error = handleDuplicateFieldsDB(error);
    if (error.name === 'ValidationError') error = handleValidationErrorDB(error);
    if (error.name === 'JsonWebTokenError') error = handleJWTError();
    if (error.name === 'TokenExpiredError') error = handleJWTExpiredError();

    error = handleAutiliaErrors(error);

    sendErrorDev(error, res);
  } else {
  
    sendErrorProd(err, res);
  }
};

export default errorHandler;

