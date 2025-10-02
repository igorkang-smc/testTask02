const { body, param } = require('express-validator');

const signupValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('password')
    .isString()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long'),
];

const loginValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isString().notEmpty().withMessage('Password is required'),
];

const bookCreationValidation = [
  body('title').notEmpty().withMessage('Title is required'),
  body('author').notEmpty().withMessage('Author is required'),
  body('description').optional().isString(),
  body('publishedYear').optional().isInt({ min: 0 }).toInt(),
  body('isbn').optional().isString(),
  body('coverImageUrl').optional().isURL().withMessage('Cover image must be a valid URL'),
];

const bookIdParamValidation = [
  param('bookId').isInt({ min: 1 }).toInt().withMessage('Valid bookId path param is required'),
];

const reviewValidation = [
  ...bookIdParamValidation,
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().isString(),
];

const wishlistValidation = [
  ...bookIdParamValidation,
  body('status')
    .optional()
    .isIn(['wishlist', 'reading', 'finished'])
    .withMessage('Status must be wishlist, reading, or finished'),
];

module.exports = {
  signupValidation,
  loginValidation,
  bookCreationValidation,
  reviewValidation,
  wishlistValidation,
  bookIdParamValidation,
};
