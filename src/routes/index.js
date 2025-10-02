const express = require('express');
const userRoutes = require('./userRoutes');
const authRoutes = require('./authRoutes');
const bookRoutes = require('./bookRoutes');

const router = express.Router();

router.use('/users', userRoutes);
router.use('/auth', authRoutes);
router.use('/books', bookRoutes);

module.exports = router;
