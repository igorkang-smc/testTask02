const express = require('express');
const authController = require('../controllers/authController');
const authenticate = require('../middleware/authenticate');
const { loginValidation } = require('../middleware/validators');

const router = express.Router();

router.post('/login', loginValidation, authController.login);
router.post('/logout', authenticate, authController.logout);

module.exports = router;
