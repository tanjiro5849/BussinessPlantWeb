const { DataTypes } = require('sequelize');
const { sequelize } = require('../database/database');

const Wallet = sequelize.define('Wallet', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },

  // ── FK: the user ───────────────────────────────────────────────────
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'users', key: 'id' },
    onDelete: 'CASCADE',
  },

  // ── Current balance ─────────────────────────────────────────────────
  balance: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0.00,
    allowNull: false,
  },

  // ── Currency (assuming NPR) ─────────────────────────────────────────
  currency: {
    type: DataTypes.STRING,
    defaultValue: 'NPR',
    allowNull: false,
  },

  // ── Account Type ────────────────────────────────────────────────────
  accountType: {
    type: DataTypes.ENUM('savings', 'current', 'investment'),
    defaultValue: 'savings',
  },

  // ── Account Status ──────────────────────────────────────────────────
  status: {
    type: DataTypes.ENUM('active', 'frozen', 'closed'),
    defaultValue: 'active',
  },

  // ── Daily Transaction Limit ─────────────────────────────────────────
  dailyLimit: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 50000.00, // NPR 50,000
  },

  // ── Monthly Transaction Limit ───────────────────────────────────────
  monthlyLimit: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 1000000.00, // NPR 1,000,000
  },
});

module.exports = Wallet;