const express = require('express');
const authenticate = require('../middleware/authenticate');
const bookController = require('../controllers/bookController');
const {
  bookCreationValidation,
  reviewValidation,
  wishlistValidation,
  bookIdParamValidation,
} = require('../middleware/validators');

const router = express.Router();

router.get('/wishlist', authenticate, bookController.listWishlist);
router.get('/', bookController.listBooks);
router.post('/', authenticate, bookCreationValidation, bookController.createBook);
router.get('/:bookId', bookIdParamValidation, bookController.getBook);
router.get('/:bookId/reviews', bookIdParamValidation, bookController.listReviews);
router.post('/:bookId/reviews', authenticate, reviewValidation, bookController.createReview);
router.post('/:bookId/wishlist', authenticate, wishlistValidation, bookController.addToWishlist);
router.delete('/:bookId/wishlist', authenticate, bookIdParamValidation, bookController.removeFromWishlist);

module.exports = router;
