const { DataTypes, Model } = require('sequelize');

class UserBook extends Model {}

module.exports = (sequelize) => {
  UserBook.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      bookId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM('wishlist', 'reading', 'finished'),
        allowNull: false,
        defaultValue: 'wishlist',
      },
    },
    {
      sequelize,
      modelName: 'UserBook',
      tableName: 'user_books',
      indexes: [
        {
          unique: true,
          fields: ['userId', 'bookId'],
        },
      ],
    }
  );

  return UserBook;
};
