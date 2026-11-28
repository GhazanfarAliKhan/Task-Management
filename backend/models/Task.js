const mongoose = require('mongoose');

const PRIORITIES = ['Low', 'Medium', 'High'];
const STATUSES = ['pending', 'in-progress', 'completed'];
const PRIORITY_RANK = { Low: 1, Medium: 2, High: 3 };

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    priority: {
      type: String,
      enum: { values: PRIORITIES, message: 'Priority must be Low, Medium or High' },
      default: 'Medium',
    },
    // Numeric mirror of priority so we can sort High > Medium > Low.
    priorityRank: { type: Number, default: 2 },
    category: {
      type: String,
      trim: true,
      default: 'General',
      maxlength: [40, 'Category cannot exceed 40 characters'],
    },
    status: {
      type: String,
      enum: { values: STATUSES, message: 'Invalid status' },
      default: 'pending',
    },
    dueDate: { type: Date, required: [true, 'Due date is required'] },
    completedAt: { type: Date, default: null },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  { timestamps: true } // createdAt / updatedAt
);

taskSchema.index({ user: 1, status: 1, dueDate: 1 });
taskSchema.index({ user: 1, createdAt: -1 });

taskSchema.pre('save', function (next) {
  if (this.isNew || this.isModified('priority')) {
    this.priorityRank = PRIORITY_RANK[this.priority];
  }
  if (this.isNew || this.isModified('status')) {
    this.completedAt = this.status === 'completed' ? this.completedAt || new Date() : null;
  }
  next();
});

taskSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    delete ret.priorityRank;
    return ret;
  },
});

const Task = mongoose.model('Task', taskSchema);
Task.PRIORITIES = PRIORITIES;
Task.STATUSES = STATUSES;

module.exports = Task;
