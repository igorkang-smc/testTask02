const { sequelize, initializeDatabase } = require('../config/database');
const defineUser = require('./user');
const defineBook = require('./book');
const defineReview = require('./review');
const defineUserBook = require('./userBook');

const User = defineUser(sequelize);
const Book = defineBook(sequelize);
const Review = defineReview(sequelize);
const UserBook = defineUserBook(sequelize);

User.belongsToMany(Book, {
  through: UserBook,
  as: 'bookmarks',
  foreignKey: 'userId',
});

Book.belongsToMany(User, {
  through: UserBook,
  as: 'bookmarkingUsers',
  foreignKey: 'bookId',
});

User.hasMany(Review, {
  as: 'reviews',
  foreignKey: 'userId',
  onDelete: 'CASCADE',
});

Review.belongsTo(User, {
  as: 'user',
  foreignKey: 'userId',
});

Book.hasMany(Review, {
  as: 'reviews',
  foreignKey: 'bookId',
  onDelete: 'CASCADE',
});

Review.belongsTo(Book, {
  as: 'book',
  foreignKey: 'bookId',
});

UserBook.belongsTo(User, { foreignKey: 'userId', as: 'user' });
UserBook.belongsTo(Book, { foreignKey: 'bookId', as: 'book' });

async function withTransaction(work) {
  const transaction = await sequelize.transaction();
  try {
    const result = await work(transaction);
    await transaction.commit();
    return result;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}

module.exports = {
  sequelize,
  initializeDatabase,
  withTransaction,
  User,
  Book,
  Review,
  UserBook,
};
