const { Op } = require('sequelize');
const { sequelize } = require('../database/database');
const Investment = require('../models/investment');
const Campaign   = require('../models/Campaign');

// ══════════════════════════════════════════════════════════════════════════
//  @desc    Investor submits an investment request (contract intent)
//  @route   POST /api/investments
//  @access  Investor only
// ══════════════════════════════════════════════════════════════════════════
const createInvestment = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { campaignId, amount, note } = req.body;
    const userId = 2;

    // 1. Campaign must exist and be Active
    const campaign = await Campaign.findByPk(campaignId, { transaction: t });
    if (!campaign) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }
    if (campaign.status !== 'Active') {
      await t.rollback();
      return res.status(400).json({ success: false, message: 'Campaign is not accepting investments' });
    }

    // 2. One investment per user per campaign
    const existing = await Investment.findOne({
      where: { userId, campaignId },
      transaction: t,
    });
    if (existing) {
      await t.rollback();
      return res.status(409).json({
        success: false,
        message: 'You have already submitted an investment request for this campaign',
      });
    }

    // 3. Create the investment record (Pending by default)
    const investment = await Investment.create(
      { userId, campaignId, amount, note: note || null },
      { transaction: t }
    );

    await t.commit();

    return res.status(201).json({
      success: true,
      message: 'Investment request submitted. The campaign owner will contact you to finalise the contract.',
      data: investment,
    });
  } catch (err) {
    await t.rollback();
    if (err.name === 'SequelizeValidationError') {
      return res.status(400).json({ success: false, message: err.errors.map(e => e.message) });
    }
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ success: false, message: 'You have already invested in this campaign' });
    }
    console.error('[createInvestment]', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ══════════════════════════════════════════════════════════════════════════
//  @desc    Get all investments for the logged-in investor
//  @route   GET /api/investments/my
//  @access  Investor only
// ══════════════════════════════════════════════════════════════════════════
const getMyInvestments = async (req, res) => {
  try {
    const investments = await Investment.findAll({
      where: { userId: req.user.id },
      include: [{
        model: Campaign,
        as: 'campaign',
        attributes: ['id', 'name', 'category', 'goal', 'raised', 'status', 'imageUrl'],
      }],
      order: [['createdAt', 'DESC']],
    });

    return res.status(200).json({ success: true, data: investments });
  } catch (err) {
    console.error('[getMyInvestments]', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ══════════════════════════════════════════════════════════════════════════
//  @desc    Admin: get all investments (optionally filtered by campaign or status)
//  @route   GET /api/investments
//  @access  Admin only
// ══════════════════════════════════════════════════════════════════════════
const getAllInvestments = async (req, res) => {
  try {
    const { campaignId, status } = req.query;
    const where = {};
    if (campaignId) where.campaignId = campaignId;
    if (status)     where.status     = status;

    const investments = await Investment.findAll({
      where,
      include: [
        {
          model: Campaign,
          as: 'campaign',
          attributes: ['id', 'name', 'category', 'goal', 'raised', 'status'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    return res.status(200).json({ success: true, data: investments });
  } catch (err) {
    console.error('[getAllInvestments]', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ══════════════════════════════════════════════════════════════════════════
//  @desc    Admin: get all investments for a specific campaign
//  @route   GET /api/investments/campaign/:campaignId
//  @access  Admin only
// ══════════════════════════════════════════════════════════════════════════
const getInvestmentsByCampaign = async (req, res) => {
  try {
    const { campaignId } = req.params;

    const campaign = await Campaign.findByPk(campaignId);
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }

    const investments = await Investment.findAll({
      where: { campaignId },
      order: [['createdAt', 'DESC']],
    });

    // Summary stats
    const totalRequested = investments.reduce((s, i) => s + Number(i.amount), 0);
    const accepted       = investments.filter(i => i.status === 'Accepted');
    const totalAccepted  = accepted.reduce((s, i) => s + Number(i.amount), 0);

    return res.status(200).json({
      success: true,
      data: investments,
      summary: {
        total:         investments.length,
        pending:       investments.filter(i => i.status === 'Pending').length,
        accepted:      accepted.length,
        rejected:      investments.filter(i => i.status === 'Rejected').length,
        totalRequested,
        totalAccepted,
      },
    });
  } catch (err) {
    console.error('[getInvestmentsByCampaign]', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ══════════════════════════════════════════════════════════════════════════
//  @desc    Admin: accept or reject an investment → updates campaign.raised
//  @route   PATCH /api/investments/:id/status
//  @access  Admin only
// ══════════════════════════════════════════════════════════════════════════
const updateInvestmentStatus = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { status, adminNote } = req.body;

    if (!['Accepted', 'Rejected'].includes(status)) {
      await t.rollback();
      return res.status(400).json({ success: false, message: 'Status must be Accepted or Rejected' });
    }

    const investment = await Investment.findByPk(req.params.id, { transaction: t });
    if (!investment) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Investment not found' });
    }

    if (investment.status !== 'Pending') {
      await t.rollback();
      return res.status(400).json({ success: false, message: `Investment is already ${investment.status}` });
    }

    const campaign = await Campaign.findByPk(investment.campaignId, { transaction: t });
    if (!campaign) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Associated campaign not found' });
    }

    // ── If Accepted → add amount to campaign.raised ───────────────────
    if (status === 'Accepted') {
      const newRaised = Number(campaign.raised) + Number(investment.amount);
      await campaign.update({ raised: newRaised }, { transaction: t });
    }

    // ── Update investment status ───────────────────────────────────────
    await investment.update(
      { status, adminNote: adminNote || null },
      { transaction: t }
    );

    await t.commit();

    return res.status(200).json({
      success: true,
      message: `Investment ${status.toLowerCase()} successfully`,
      data: {
        investment,
        campaignRaised: status === 'Accepted' ? campaign.raised : undefined,
      },
    });
  } catch (err) {
    await t.rollback();
    console.error('[updateInvestmentStatus]', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ══════════════════════════════════════════════════════════════════════════
//  @desc    Investor cancels a Pending investment request
//  @route   DELETE /api/investments/:id
//  @access  Investor only (own investment)
// ══════════════════════════════════════════════════════════════════════════
const cancelInvestment = async (req, res) => {
  try {
    const investment = await Investment.findByPk(req.params.id);
    if (!investment) {
      return res.status(404).json({ success: false, message: 'Investment not found' });
    }

    // Only the owner can cancel
    if (investment.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Can only cancel Pending requests
    if (investment.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an investment that is already ${investment.status}`,
      });
    }

    await investment.destroy();

    return res.status(200).json({ success: true, message: 'Investment request cancelled' });
  } catch (err) {
    console.error('[cancelInvestment]', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  createInvestment,
  getMyInvestments,
  getAllInvestments,
  getInvestmentsByCampaign,
  updateInvestmentStatus,
  cancelInvestment,
};