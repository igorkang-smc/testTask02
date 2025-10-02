const express = require('express');
const userController = require('../controllers/userController');
const { signupValidation } = require('../middleware/validators');

const router = express.Router();

router.post('/signup', signupValidation, userController.signup);

module.exports = router;
