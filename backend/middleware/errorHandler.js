module.exports = function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  console.error('API error:', error);
  const status = error.status || 500;
  res.status(status).json({
    error: status === 500 ? 'Internal server error' : error.message
  });
};
