const { DataTypes } = require('sequelize');
const { sequelize } = require('../database/database'); // ← your existing db.js

const Campaign = sequelize.define('Campaign', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },

  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Campaign name is required' },
      len: { args: [3, 120], msg: 'Name must be between 3 and 120 characters' },
    },
  },

  description: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Description is required' },
    },
  },

  category: {
    type: DataTypes.ENUM(
      'Services',
      'Food & Beverage',
      'Technology',
      'Agriculture',
      'Energy',
      'Healthcare'
    ),
    allowNull: false,
  },

  goal: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false,
    validate: {
      min: { args: [1000], msg: 'Goal must be at least NPR 1,000' },
    },
  },

  raised: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0,
  },

  imageUrl: {
    type: DataTypes.STRING,
    allowNull: true,
  },

  status: {
    type: DataTypes.ENUM('Pending', 'Active', 'Closed', 'Rejected'),
    defaultValue: 'Pending',
  },

  // FK → Users table (the admin who created this campaign)
  createdBy: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'users', key: 'id' },
    onDelete: 'CASCADE',
  },

  deadline: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  tableName: 'campaigns',
  timestamps: true,   // createdAt, updatedAt
  paranoid: true,     // soft deletes via deletedAt
});

module.exports = Campaign;