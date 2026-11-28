const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const pickTaskFields = ({ title, description, priority, category, status, dueDate }) => {
  const data = { title, description, priority, category, status, dueDate };
  Object.keys(data).forEach((k) => data[k] === undefined && delete data[k]);
  if (data.category === '') data.category = 'General';
  return data;
};

const findOwnedTask = async (id, userId) => {
  // Always scope by user so people can never read or change someone else's task.
  const task = await Task.findOne({ _id: id, user: userId });
  if (!task) throw new ApiError(404, 'Task not found');
  return task;
};

// GET /api/tasks?search=&status=&priority=&category=&overdue=&sort=&order=&page=&limit=
exports.getTasks = asyncHandler(async (req, res) => {
  const { search, status, priority, category, overdue, sort = 'createdAt', order = 'desc' } = req.query;
  const page = req.query.page || 1;
  const limit = req.query.limit || 10;

  const filter = { user: req.user._id };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (category) filter.category = String(category);
  if (overdue === 'true') {
    filter.status = { $ne: 'completed' };
    filter.dueDate = { $lt: new Date() };
  }
  if (search && search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: rx }, { description: rx }, { category: rx }];
  }

  const sortField = { dueDate: 'dueDate', createdAt: 'createdAt', priority: 'priorityRank', title: 'title' }[sort];
  const dir = order === 'asc' ? 1 : -1;
  const sortSpec = { [sortField]: dir };
  if (sortField !== 'createdAt') sortSpec.createdAt = -1; // stable tie-breaker

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .sort(sortSpec)
      .collation({ locale: 'en', strength: 2 }) // case-insensitive title sort
      .skip((page - 1) * limit)
      .limit(limit),
    Task.countDocuments(filter),
  ]);

  res.json({ tasks, pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) } });
});

// GET /api/tasks/categories
exports.getCategories = asyncHandler(async (req, res) => {
  const categories = await Task.distinct('category', { user: req.user._id });
  res.json({ categories: categories.sort((a, b) => a.localeCompare(b)) });
});

// GET /api/tasks/stats
exports.getStats = asyncHandler(async (req, res) => {
  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 6));
  const perDay = (field) => [
    { $match: { [field]: { $gte: start } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: `$${field}` } }, count: { $sum: 1 } } },
  ];

  const [agg] = await Task.aggregate([
    { $match: { user: req.user._id } },
    {
      $facet: {
        status: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        priority: [{ $group: { _id: '$priority', count: { $sum: 1 } } }],
        category: [{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 6 }],
        overdue: [{ $match: { status: { $ne: 'completed' }, dueDate: { $lt: now } } }, { $count: 'count' }],
        created: perDay('createdAt'),
        completed: perDay('completedAt'),
      },
    },
  ]);

  const toMap = (rows) => Object.fromEntries(rows.map((r) => [r._id, r.count]));
  const byStatus = { pending: 0, 'in-progress': 0, completed: 0, ...toMap(agg.status) };
  const byPriority = { Low: 0, Medium: 0, High: 0, ...toMap(agg.priority) };
  const total = byStatus.pending + byStatus['in-progress'] + byStatus.completed;

  const created = toMap(agg.created);
  const completed = toMap(agg.completed);
  const trend = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i);
    const key = d.toISOString().slice(0, 10);
    return { date: key, created: created[key] || 0, completed: completed[key] || 0 };
  });

  const recent = await Task.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(5);

  res.json({
    totals: {
      total,
      completed: byStatus.completed,
      pending: byStatus.pending,
      inProgress: byStatus['in-progress'],
      overdue: agg.overdue[0]?.count || 0,
      completionRate: total ? Math.round((byStatus.completed / total) * 100) : 0,
    },
    byStatus,
    byPriority,
    byCategory: agg.category.map((c) => ({ category: c._id, count: c.count })),
    trend,
    recent,
  });
});

// GET /api/tasks/:id
exports.getTask = asyncHandler(async (req, res) => {
  res.json({ task: await findOwnedTask(req.params.id, req.user._id) });
});

// POST /api/tasks
exports.createTask = asyncHandler(async (req, res) => {
  const task = await Task.create({ ...pickTaskFields(req.body), user: req.user._id });
  res.status(201).json({ task });
});

// PUT /api/tasks/:id
exports.updateTask = asyncHandler(async (req, res) => {
  const task = await findOwnedTask(req.params.id, req.user._id);
  task.set(pickTaskFields(req.body));
  await task.save(); // runs validators + pre-save hook
  res.json({ task });
});

// PATCH /api/tasks/:id/status
exports.updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await findOwnedTask(req.params.id, req.user._id);
  task.status = req.body.status;
  await task.save();
  res.json({ task });
});

// DELETE /api/tasks/:id
exports.deleteTask = asyncHandler(async (req, res) => {
  const task = await findOwnedTask(req.params.id, req.user._id);
  await task.deleteOne();
  res.json({ message: 'Task deleted', id: task._id });
});
