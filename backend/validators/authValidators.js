const { body } = require('express-validator');

const password = (field = 'password') =>
  body(field)
    .isString().withMessage('Password is required')
    .bail()
    .isLength({ min: 8, max: 72 }).withMessage('Password must be 8–72 characters')
    .matches(/[A-Za-z]/).withMessage('Password must contain a letter')
    .matches(/\d/).withMessage('Password must contain a number');

const email = body('email')
  .isString().withMessage('Email is required')
  .bail()
  .trim()
  .toLowerCase()
  .isEmail().withMessage('Enter a valid email address');

const name = body('name')
  .isString().withMessage('Name is required')
  .bail()
  .trim()
  .isLength({ min: 2, max: 50 }).withMessage('Name must be 2–50 characters');

exports.register = [name, email, password()];

exports.login = [
  email,
  body('password').isString().notEmpty().withMessage('Password is required'),
];

exports.updateProfile = [name, email];

exports.changePassword = [
  body('currentPassword').isString().notEmpty().withMessage('Current password is required'),
  password('newPassword'),
];

exports.deleteAccount = [
  body('password').isString().notEmpty().withMessage('Password is required'),
];
