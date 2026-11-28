const User = require('../models/User');
const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// PUT /api/users/profile
exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, email } = req.body;

  if (email !== req.user.email && (await User.exists({ email, _id: { $ne: req.user._id } }))) {
    throw new ApiError(409, 'That email is already in use');
  }

  req.user.name = name;
  req.user.email = email;
  await req.user.save();
  res.json({ user: req.user });
});

// PUT /api/users/password
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(currentPassword))) {
    throw new ApiError(400, 'Current password is incorrect');
  }
  if (currentPassword === newPassword) {
    throw new ApiError(400, 'New password must be different from the current one');
  }

  user.password = newPassword; // hashed by the pre-save hook
  await user.save();
  res.json({ message: 'Password updated' });
});

// DELETE /api/users/me  (also removes the user's tasks)
exports.deleteAccount = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(req.body.password))) {
    throw new ApiError(400, 'Password is incorrect');
  }

  await Task.deleteMany({ user: user._id });
  await user.deleteOne();
  res.json({ message: 'Account deleted' });
});
