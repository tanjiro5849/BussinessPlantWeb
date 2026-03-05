const { sequelize } = require('../database/database');
const Wallet = require('../models/wallet');
const Transaction = require('../models/transaction');
const Investment = require('../models/investment');
const { Op } = require('sequelize');

// ══════════════════════════════════════════════════════════════════════════
//  @desc    Get user's wallet
//  @route   GET /api/wallet
//  @access  Private
// ══════════════════════════════════════════════════════════════════════════
const getWallet = async (req, res) => {
  try {
    let wallet = await Wallet.findOne({ where: { userId: req.user.id } });
    if (!wallet) {
      // Create wallet if it doesn't exist
      wallet = await Wallet.create({ userId: req.user.id });
    }
    return res.status(200).json({ success: true, data: wallet });
  } catch (err) {
    console.error('[getWallet]', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ══════════════════════════════════════════════════════════════════════════
//  @desc    Deposit money to wallet
//  @route   POST /api/wallet/deposit
//  @access  Private
// ══════════════════════════════════════════════════════════════════════════
const deposit = async (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0) {
    return res.status(400).json({ success: false, message: 'Valid amount required' });
  }

  const t = await sequelize.transaction();
  try {
    let wallet = await Wallet.findOne({ where: { userId: req.user.id }, transaction: t });
    if (!wallet) {
      wallet = await Wallet.create({ userId: req.user.id }, { transaction: t });
    }

    wallet.balance = parseFloat(wallet.balance) + parseFloat(amount);
    await wallet.save({ transaction: t });

    await Transaction.create({
      userId: req.user.id,
      type: 'deposit',
      amount: amount,
      description: 'Deposit to wallet',
    }, { transaction: t });

    await t.commit();
    return res.status(200).json({ success: true, message: 'Deposit successful', data: wallet });
  } catch (err) {
    await t.rollback();
    console.error('[deposit]', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ══════════════════════════════════════════════════════════════════════════
//  @desc    Withdraw money from wallet
//  @route   POST /api/wallet/withdraw
//  @access  Private
// ══════════════════════════════════════════════════════════════════════════
const withdraw = async (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0) {
    return res.status(400).json({ success: false, message: 'Valid amount required' });
  }

  const t = await sequelize.transaction();
  try {
    const wallet = await Wallet.findOne({ where: { userId: req.user.id }, transaction: t });
    if (!wallet || parseFloat(wallet.balance) < parseFloat(amount)) {
      await t.rollback();
      return res.status(400).json({ success: false, message: 'Insufficient balance' });
    }

    wallet.balance = parseFloat(wallet.balance) - parseFloat(amount);
    await wallet.save({ transaction: t });

    await Transaction.create({
      userId: req.user.id,
      type: 'withdraw',
      amount: amount,
      description: 'Withdrawal from wallet',
    }, { transaction: t });

    await t.commit();
    return res.status(200).json({ success: true, message: 'Withdrawal successful', data: wallet });
  } catch (err) {
    await t.rollback();
    console.error('[withdraw]', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ══════════════════════════════════════════════════════════════════════════
//  @desc    Get user's transactions
//  @route   GET /api/wallet/transactions
//  @access  Private
// ══════════════════════════════════════════════════════════════════════════
const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']],
    });
    return res.status(200).json({ success: true, data: transactions });
  } catch (err) {
    console.error('[getTransactions]', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ══════════════════════════════════════════════════════════════════════════
//  @desc    Get user's portfolio (investments summary)
//  @route   GET /api/wallet/portfolio
//  @access  Private
// ══════════════════════════════════════════════════════════════════════════
const getPortfolio = async (req, res) => {
  try {
    const investments = await Investment.findAll({
      where: { userId: req.user.id, status: 'Accepted' },
      include: [{
        model: require('../models/campaign'),
        as: 'campaign',
        attributes: ['id', 'name', 'category', 'goal', 'raised', 'status'],
      }],
    });

    const totalInvested = investments.reduce((sum, inv) => sum + parseFloat(inv.amount), 0);
    const activeInvestments = investments.filter(inv => inv.campaign.status === 'active');

    return res.status(200).json({
      success: true,
      data: {
        totalInvested,
        activeInvestments: activeInvestments.length,
        investments,
      },
    });
  } catch (err) {
    console.error('[getPortfolio]', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ══════════════════════════════════════════════════════════════════════════
//  @desc    Transfer money to another user
//  @route   POST /api/wallet/transfer
//  @access  Private
// ══════════════════════════════════════════════════════════════════════════
const transferMoney = async (req, res) => {
  const { recipientId, amount, description } = req.body;
  if (!recipientId || !amount || amount <= 0) {
    return res.status(400).json({ success: false, message: 'Valid recipient and amount required' });
  }

  const t = await sequelize.transaction();
  try {
    const senderWallet = await Wallet.findOne({ where: { userId: req.user.id }, transaction: t });
    const recipientWallet = await Wallet.findOne({ where: { userId: recipientId }, transaction: t });

    if (!senderWallet || !recipientWallet) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Wallet not found' });
    }

    if (parseFloat(senderWallet.balance) < parseFloat(amount)) {
      await t.rollback();
      return res.status(400).json({ success: false, message: 'Insufficient balance' });
    }

    // Check daily/monthly limits (simplified)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    const todayTransactions = await Transaction.findAll({
      where: {
        userId: req.user.id,
        type: 'transfer',
        createdAt: { [Op.gte]: today },
        status: 'completed'
      },
      transaction: t
    });

    const todayTotal = todayTransactions.reduce((sum, tx) => sum + parseFloat(tx.amount), 0);
    if (todayTotal + parseFloat(amount) > parseFloat(senderWallet.dailyLimit)) {
      await t.rollback();
      return res.status(400).json({ success: false, message: 'Daily transfer limit exceeded' });
    }

    // Perform transfer
    senderWallet.balance = parseFloat(senderWallet.balance) - parseFloat(amount);
    recipientWallet.balance = parseFloat(recipientWallet.balance) + parseFloat(amount);

    await senderWallet.save({ transaction: t });
    await recipientWallet.save({ transaction: t });

    // Create transactions
    const transferId = require('crypto').randomUUID();
    await Transaction.create({
      userId: req.user.id,
      type: 'transfer',
      amount: amount,
      description: description || `Transfer to user ${recipientId}`,
      referenceId: transferId,
      paymentMethod: 'wallet',
    }, { transaction: t });

    await Transaction.create({
      userId: recipientId,
      type: 'transfer',
      amount: amount,
      description: description || `Transfer from user ${req.user.id}`,
      referenceId: transferId,
      paymentMethod: 'wallet',
    }, { transaction: t });

    await t.commit();
    return res.status(200).json({ success: true, message: 'Transfer successful' });
  } catch (err) {
    await t.rollback();
    console.error('[transferMoney]', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ══════════════════════════════════════════════════════════════════════════
//  @desc    Get wallet statistics
//  @route   GET /api/wallet/stats
//  @access  Private
// ══════════════════════════════════════════════════════════════════════════
const getWalletStats = async (req, res) => {
  try {
    const wallet = await Wallet.findOne({ where: { userId: req.user.id } });
    if (!wallet) {
      return res.status(404).json({ success: false, message: 'Wallet not found' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    // Today's transactions
    const todayTransactions = await Transaction.findAll({
      where: {
        userId: req.user.id,
        createdAt: { [Op.gte]: today },
        status: 'completed'
      }
    });

    // Monthly transactions
    const monthlyTransactions = await Transaction.findAll({
      where: {
        userId: req.user.id,
        createdAt: { [Op.gte]: monthStart },
        status: 'completed'
      }
    });

    const todayDeposits = todayTransactions.filter(tx => tx.type === 'deposit').reduce((sum, tx) => sum + parseFloat(tx.amount), 0);
    const todayWithdrawals = todayTransactions.filter(tx => tx.type === 'withdraw').reduce((sum, tx) => sum + parseFloat(tx.amount), 0);
    const monthlyVolume = monthlyTransactions.reduce((sum, tx) => sum + parseFloat(tx.amount), 0);

    return res.status(200).json({
      success: true,
      data: {
        balance: wallet.balance,
        todayDeposits,
        todayWithdrawals,
        monthlyVolume,
        dailyLimit: wallet.dailyLimit,
        monthlyLimit: wallet.monthlyLimit,
        accountType: wallet.accountType,
        status: wallet.status,
      }
    });
  } catch (err) {
    console.error('[getWalletStats]', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  getWallet,
  deposit,
  withdraw,
  getTransactions,
  getPortfolio,
  transferMoney,
  getWalletStats,
};