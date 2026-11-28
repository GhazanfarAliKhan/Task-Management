const { body, param, query } = require('express-validator');
const Task = require('../models/Task');

exports.id = [param('id').isMongoId().withMessage('Invalid task id')];

const taskFields = [
  body('title')
    .isString().withMessage('Title is required')
    .bail()
    .trim()
    .isLength({ min: 1, max: 100 }).withMessage('Title must be 1–100 characters'),
  body('description')
    .optional({ nullable: true })
    .isString().withMessage('Description must be text')
    .bail()
    .trim()
    .isLength({ max: 1000 }).withMessage('Description cannot exceed 1000 characters'),
  body('priority')
    .optional()
    .isIn(Task.PRIORITIES).withMessage('Priority must be Low, Medium or High'),
  body('category')
    .optional({ nullable: true })
    .isString().withMessage('Category must be text')
    .bail()
    .trim()
    .isLength({ max: 40 }).withMessage('Category cannot exceed 40 characters'),
  body('status')
    .optional()
    .isIn(Task.STATUSES).withMessage('Invalid status'),
  body('dueDate')
    .notEmpty().withMessage('Due date is required')
    .bail()
    .isISO8601().withMessage('Due date must be a valid date')
    .toDate(),
];

exports.create = taskFields;
exports.update = [...exports.id, ...taskFields];

exports.updateStatus = [
  ...exports.id,
  body('status').isIn(Task.STATUSES).withMessage('Status must be pending, in-progress or completed'),
];

exports.list = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be 1 or more').toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('limit must be 1–50').toInt(),
  query('status').optional().isIn(Task.STATUSES).withMessage('Invalid status filter'),
  query('priority').optional().isIn(Task.PRIORITIES).withMessage('Invalid priority filter'),
  query('category').optional().isString().withMessage('Invalid category filter').isLength({ max: 40 }),
  query('search').optional().isString().withMessage('Invalid search').isLength({ max: 100 }),
  query('overdue').optional().isIn(['true', 'false']).withMessage('overdue must be true or false'),
  query('sort').optional().isIn(['dueDate', 'createdAt', 'priority', 'title']).withMessage('Invalid sort field'),
  query('order').optional().isIn(['asc', 'desc']).withMessage('Order must be asc or desc'),
];
