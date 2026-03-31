import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import User from './User.js';

const CheckIn = sequelize.define(
  'CheckIn',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: 'id',
      },
    },
    // ISO date string (YYYY-MM-DD) to ensure one check-in per day
    date: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isDate: true,
      },
    },
    // Status: 'workout', 'rest', 'missed'
    status: {
      type: DataTypes.ENUM('workout', 'rest', 'missed'),
      allowNull: false,
    },
    // Notes (optional)
    notes: {
      type: DataTypes.TEXT,
      defaultValue: '',
    },
    // Calculated flag: was this the correct expected action?
    isCorrect: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['userId', 'date'], // Compound unique index to ensure one check-in per user per day
      },
    ],
  }
);

// Define association
CheckIn.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(CheckIn, { foreignKey: 'userId' });

export default CheckIn;
