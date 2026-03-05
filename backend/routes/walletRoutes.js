const express = require('express');
const router = express.Router();

const {
  getWallet,
  deposit,
  withdraw,
  getTransactions,
  getPortfolio,
  transferMoney,
  getWalletStats,
} = require('../controllers/walletController');

const { protect } = require('../middleware/auth');

// ─────────────────────────────────────────────────────────────────────────
//  Wallet routes
// ─────────────────────────────────────────────────────────────────────────

// GET    /api/wallet              → get user's wallet
router.get('/', protect, getWallet);

// POST   /api/wallet/deposit       → deposit money
router.post('/deposit', protect, deposit);

// POST   /api/wallet/withdraw      → withdraw money
router.post('/withdraw', protect, withdraw);

// GET    /api/wallet/transactions  → get transaction history
router.get('/transactions', protect, getTransactions);

// GET    /api/wallet/portfolio     → get investment portfolio
router.get('/portfolio', protect, getPortfolio);

// POST   /api/wallet/transfer       → transfer money to another user
router.post('/transfer', protect, transferMoney);

// GET    /api/wallet/stats          → get wallet statistics
router.get('/stats', protect, getWalletStats);

module.exports = router;