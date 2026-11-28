const router = require('express').Router();
const c = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const v = require('../validators/authValidators');

router.use(protect);

router.put('/profile', v.updateProfile, validate, c.updateProfile);
router.put('/password', v.changePassword, validate, c.changePassword);
router.delete('/me', v.deleteAccount, validate, c.deleteAccount);

module.exports = router;
