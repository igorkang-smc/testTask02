const AppError = require('../utils/appError');
const { Review, Book, User, withTransaction } = require('../models');

async function createReview({ bookId, userId, rating, comment }) {
  const book = await Book.findByPk(bookId);
  if (!book) {
    throw new AppError('Book not found', 404);
  }

  const existing = await Review.findOne({ where: { bookId, userId } });
  if (existing) {
    throw new AppError('You have already reviewed this book', 409);
  }

  const review = await withTransaction((transaction) =>
    Review.create(
      {
        bookId,
        userId,
        rating,
        comment,
      },
      { transaction }
    )
  );

  await review.reload({
    include: [
      { model: User, as: 'user', attributes: ['id', 'name'] },
    ],
  });

  return review;
}

async function listReviews(bookId) {
  const book = await Book.findByPk(bookId);
  if (!book) {
    throw new AppError('Book not found', 404);
  }

  return Review.findAll({
    where: { bookId },
    include: [{ model: User, as: 'user', attributes: ['id', 'name'] }],
    order: [['createdAt', 'DESC']],
  });
}

module.exports = {
  createReview,
  listReviews,
};
