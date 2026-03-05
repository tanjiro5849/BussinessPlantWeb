// associations.js
// Import this file ONCE in index.js after all models are loaded
// It defines the relationships between models so Sequelize knows how to JOIN them

const Register  = require('./userModel');     // your existing User model
const Campaign  = require('./campaign');
const Investment = require('./investment');
const Wallet = require('./wallet');
const Transaction = require('./transaction');

// ── User ↔ Campaign ───────────────────────────────────────────────────────
Register.hasMany(Campaign,    { foreignKey: 'createdBy', as: 'campaigns' });
Campaign.belongsTo(Register,  { foreignKey: 'createdBy', as: 'creator' });

// ── User ↔ Investment ─────────────────────────────────────────────────────
Register.hasMany(Investment,   { foreignKey: 'userId',     as: 'investments' });
Investment.belongsTo(Register, { foreignKey: 'userId',     as: 'investor' });

// ── Campaign ↔ Investment ─────────────────────────────────────────────────
Campaign.hasMany(Investment,   { foreignKey: 'campaignId', as: 'investments' });
Investment.belongsTo(Campaign, { foreignKey: 'campaignId', as: 'campaign' });

// ── User ↔ Wallet ────────────────────────────────────────────────────────
Register.hasOne(Wallet, { foreignKey: 'userId', as: 'wallet' });
Wallet.belongsTo(Register, { foreignKey: 'userId', as: 'user' });

// ── User ↔ Transaction ───────────────────────────────────────────────────
Register.hasMany(Transaction, { foreignKey: 'userId', as: 'transactions' });
Transaction.belongsTo(Register, { foreignKey: 'userId', as: 'user' });