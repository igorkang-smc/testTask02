const AppError = require('../utils/appError');
const { UserBook, Book, withTransaction } = require('../models');

async function addOrUpdateBookmark({ userId, bookId, status = 'wishlist' }) {
  const book = await Book.findByPk(bookId);
  if (!book) {
    throw new AppError('Book not found', 404);
  }

  const bookmark = await withTransaction(async (transaction) => {
    const [record, created] = await UserBook.findOrCreate({
      where: { userId, bookId },
      defaults: { status },
      transaction,
    });

    if (!created && status && record.status !== status) {
      record.status = status;
      await record.save({ transaction });
    }

    return record;
  });

  return bookmark;
}

async function removeBookmark({ userId, bookId }) {
  const deleted = await withTransaction((transaction) =>
    UserBook.destroy({ where: { userId, bookId }, transaction })
  );

  if (!deleted) {
    throw new AppError('Bookmark not found', 404);
  }
}

async function listBookmarks(userId) {
  return UserBook.findAll({
    where: { userId },
    include: [{ model: Book, as: 'book' }],
    order: [['updatedAt', 'DESC']],
  });
}

module.exports = {
  addOrUpdateBookmark,
  removeBookmark,
  listBookmarks,
};
