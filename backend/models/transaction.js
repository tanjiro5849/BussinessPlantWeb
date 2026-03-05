const { DataTypes } = require('sequelize');
const { sequelize } = require('../database/database');

const Transaction = sequelize.define('Transaction', {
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

  // ── Transaction type ───────────────────────────────────────────────
  type: {
    type: DataTypes.ENUM('deposit', 'withdraw', 'investment', 'refund', 'transfer', 'fee'),
    allowNull: false,
  },

  // ── Amount ─────────────────────────────────────────────────────────
  amount: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false,
  },

  // ── Status ─────────────────────────────────────────────────────────
  status: {
    type: DataTypes.ENUM('pending', 'completed', 'failed', 'cancelled'),
    defaultValue: 'completed',
  },

  // ── Optional description ───────────────────────────────────────────
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },

  // ── Reference to related entities (e.g., investmentId, transferId) ─
  referenceId: {
    type: DataTypes.UUID,
    allowNull: true,
  },

  // ── Payment Method ─────────────────────────────────────────────────
  paymentMethod: {
    type: DataTypes.ENUM('bank_transfer', 'card', 'wallet', 'cash', 'online'),
    defaultValue: 'wallet',
  },

  // ── Transaction Fee ────────────────────────────────────────────────
  fee: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00,
  },

  // ── External Reference (bank ref, payment gateway id) ─────────────
  externalRef: {
    type: DataTypes.STRING,
    allowNull: true,
  },
});

module.exports = Transaction;