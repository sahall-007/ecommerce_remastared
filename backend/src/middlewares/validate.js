const statusCodes = require('../constants/statusCodes');
const errorMessages = require('../constants/errorMessages');
const { sendError } = require('../utils/responseHandler');

const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    const errors = error.details.map((d) => d.message);
    return sendError(res, statusCodes.BAD_REQUEST, errorMessages.VALIDATION_ERROR, errors);
  }
  next();
};

module.exports = validate;
