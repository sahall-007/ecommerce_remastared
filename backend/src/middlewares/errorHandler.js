const statusCodes = require('../constants/statusCodes');
const errorMessages = require('../constants/errorMessages');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  console.error(err.stack || err.message);
  const status = err.statusCode || statusCodes.INTERNAL_SERVER_ERROR;
  const message = err.message || errorMessages.INTERNAL_ERROR;
  return res.status(status).json({ success: false, message });
};

module.exports = errorHandler;
