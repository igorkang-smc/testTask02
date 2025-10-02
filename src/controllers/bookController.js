const { validationResult } = require('express-validator');
const bookService = require('../services/bookService');
const reviewService = require('../services/reviewService');
const userBookService = require('../services/userBookService');
const AppError = require('../utils/appError');

const parseId = (value) => Number.parseInt(value, 10);

function validationFailed(req, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    next(new AppError('Validation failed', 422, errors.array()));
    return true;
  }
  return false;
}

async function listBooks(req, res, next) {
  try {
    const { page = 1, pageSize = 10, search } = req.query;
    const result = await bookService.listBooks({
      page: parseInt(page, 10) || 1,
      pageSize: parseInt(pageSize, 10) || 10,
      search,
    });

    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function getBook(req, res, next) {
  try {
    if (validationFailed(req, next)) return undefined;

    const { bookId } = req.params;
    const book = await bookService.getBookById(parseId(bookId));
    return res.json({ book });
  } catch (error) {
    return next(error);
  }
}

async function createBook(req, res, next) {
  try {
    if (validationFailed(req, next)) return undefined;

    const book = await bookService.createBook(req.body);

    return res.status(201).json({ book });
  } catch (error) {
    return next(error);
  }
}

async function createReview(req, res, next) {
  try {
    if (validationFailed(req, next)) return undefined;

    const { bookId } = req.params;
    const { rating, comment } = req.body;
    const review = await reviewService.createReview({
      bookId: parseId(bookId),
      userId: req.user.id,
      rating,
      comment,
    });

    return res.status(201).json({ review });
  } catch (error) {
    return next(error);
  }
}

async function listReviews(req, res, next) {
  try {
    if (validationFailed(req, next)) return undefined;

    const { bookId } = req.params;
    const reviews = await reviewService.listReviews(parseId(bookId));
    return res.json({ reviews });
  } catch (error) {
    return next(error);
  }
}

async function addToWishlist(req, res, next) {
  try {
    if (validationFailed(req, next)) return undefined;

    const { bookId } = req.params;
    const { status } = req.body;
    const bookmark = await userBookService.addOrUpdateBookmark({
      userId: req.user.id,
      bookId: parseId(bookId),
      status,
    });

    return res.status(201).json({ bookmark });
  } catch (error) {
    return next(error);
  }
}

async function removeFromWishlist(req, res, next) {
  try {
    if (validationFailed(req, next)) return undefined;

    const { bookId } = req.params;
    await userBookService.removeBookmark({ userId: req.user.id, bookId: parseId(bookId) });
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
}

async function listWishlist(req, res, next) {
  try {
    const bookmarks = await userBookService.listBookmarks(req.user.id);
    return res.json({ bookmarks });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listBooks,
  getBook,
  createBook,
  createReview,
  listReviews,
  addToWishlist,
  removeFromWishlist,
  listWishlist,
};
