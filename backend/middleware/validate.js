const { validationResult } = require('express-validator');

// Turns express-validator results into a consistent 422 response.
module.exports = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array({ onlyFirstError: true }).map((e) => ({
    field: e.path,
    message: e.msg,
  }));
  return res.status(422).json({ message: errors[0].message, errors });
};
