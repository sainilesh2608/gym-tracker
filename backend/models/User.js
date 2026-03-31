import { DataTypes } from 'sequelize';
import bcryptjs from 'bcryptjs';
import sequelize from '../config/database.js';

const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Please provide a name' },
      },
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      lowercase: true,
      validate: {
        isEmail: { msg: 'Please provide a valid email' },
      },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        len: { args: [6, 255], msg: 'Password must be at least 6 characters' },
      },
    },
    // Workout routine: Days of the week (0-6 where 0 is Sunday)
    // Stored as JSON string (e.g., "[1,2,4,5]")
    workoutDays: {
      type: DataTypes.JSON,
      defaultValue: [1, 2, 4, 5], // Default: Mon, Tue, Thu, Fri
    },
    timezone: {
      type: DataTypes.STRING,
      defaultValue: 'UTC',
    },
    // Tracking stats
    currentStreak: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    longestStreak: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    totalActiveDays: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    disciplineScore: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    timestamps: true,
    hooks: {
      beforeCreate: async (user) => {
        if (user.password) {
          const salt = await bcryptjs.genSalt(10);
          user.password = await bcryptjs.hash(user.password, salt);
        }
      },
      beforeUpdate: async (user) => {
        if (user.changed('password')) {
          const salt = await bcryptjs.genSalt(10);
          user.password = await bcryptjs.hash(user.password, salt);
        }
      },
    },
  }
);

// Instance method to check password
User.prototype.matchPassword = async function (enteredPassword) {
  return await bcryptjs.compare(enteredPassword, this.password);
};

// Method to return user data without password
User.prototype.toJSON = function () {
  const { password, ...user } = this.dataValues;
  return user;
};

export default User;
