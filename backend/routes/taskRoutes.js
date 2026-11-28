const router = require('express').Router();
const c = require('../controllers/taskController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const v = require('../validators/taskValidators');

router.use(protect); // every task route requires a valid JWT

router.route('/')
  .get(v.list, validate, c.getTasks)
  .post(v.create, validate, c.createTask);

// Fixed paths must be declared before "/:id"
router.get('/stats', c.getStats);
router.get('/categories', c.getCategories);

router.route('/:id')
  .get(v.id, validate, c.getTask)
  .put(v.update, validate, c.updateTask)
  .delete(v.id, validate, c.deleteTask);

router.patch('/:id/status', v.updateStatus, validate, c.updateTaskStatus);

module.exports = router;
