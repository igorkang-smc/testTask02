const { Op } = require('sequelize');
const AppError = require('../utils/appError');
const { Book, Review, User, withTransaction } = require('../models');

async function listBooks({ page = 1, pageSize = 10, search } = {}) {
  const limit = Math.min(pageSize, 50);
  const offset = (page - 1) * limit;

  const where = {};
  if (search) {
    where[Op.or] = [
      { title: { [Op.like]: `%${search}%` } },
      { author: { [Op.like]: `%${search}%` } },
    ];
  }

  const { rows, count } = await Book.findAndCountAll({
    where,
    limit,
    offset,
    order: [['createdAt', 'DESC']],
  });

  return {
    items: rows,
    pagination: {
      total: count,
      page,
      pageSize: limit,
      totalPages: Math.ceil(count / limit) || 1,
    },
  };
}

async function getBookById(id) {
  const book = await Book.findByPk(id, {
    include: [
      {
        model: Review,
        as: 'reviews',
        include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
      },
    ],
  });

  if (!book) {
    throw new AppError('Book not found', 404);
  }

  return book;
}

async function createBook(data) {
  return withTransaction((transaction) => Book.create(data, { transaction }));
}

module.exports = {
  listBooks,
  getBookById,
  createBook,
};
