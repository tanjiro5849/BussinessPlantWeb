const router = require('express').Router();
const multer = require("multer");
const upload = multer();

const {registerUser, userLogin} = require('../controllers/userController');
const verifyEmail = require('../helpers/verifyEmail');

router.post('/registerUser', registerUser);
router.post('/userLogin', userLogin);
router.get('/verify-email', verifyEmail);

module.exports = router;