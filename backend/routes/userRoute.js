const router = require('express').Router();


const {registerUser, userLogin, getProfile, updateProfile} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const verifyEmail = require('../helpers/verifyEmail');

router.post('/register', registerUser);
router.post('/userLogin', userLogin);
router.get('/verify-email', verifyEmail);

// Protected routes
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);

module.exports = router;