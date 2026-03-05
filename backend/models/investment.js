const { DataTypes } = require('sequelize');
const { sequelize } = require('../database/database');

const Investment = sequelize.define('Investment', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },

  // ── FK: the investor ───────────────────────────────────────────────────
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'users', key: 'id' },
    onDelete: 'CASCADE',
  },

  // ── FK: the campaign being invested in ────────────────────────────────
  campaignId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'campaigns', key: 'id' },
    onDelete: 'CASCADE',
  },

  // ── How much the investor wants to commit ─────────────────────────────
  amount: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false,
    validate: {
      min: { args: [100], msg: 'Minimum investment is NPR 100' },
    },
  },

  // ── Contract status ───────────────────────────────────────────────────
  status: {
    type: DataTypes.ENUM('Pending', 'Accepted', 'Rejected'),
    defaultValue: 'Pending',
  },

  // ── Optional note from investor ───────────────────────────────────────
  note: {
    type: DataTypes.TEXT,
    allowNull: true,
  },

  // ── Optional note from admin when accepting/rejecting ─────────────────
  adminNote: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'investments',
  timestamps: true,
  // Unique constraint: one investment per user per campaign
  indexes: [
    {
      unique: true,
      fields: ['userId', 'campaignId'],
      name: 'unique_user_campaign_investment',
    },
  ],
});

module.exports = Investment;