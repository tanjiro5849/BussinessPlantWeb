const { Op } = require('sequelize');
const Campaign = require('../models/Campaign');

// ── Helpers ────────────────────────────────────────────────────────────────
const paginate = (query) => {
  const page  = Math.max(1, parseInt(query.page)  || 1);
  const limit = Math.min(50, parseInt(query.limit) || 10);
  return { limit, offset: (page - 1) * limit, page };
};

// ══════════════════════════════════════════════════════════════════════════
//  @desc    Create a new campaign
//  @route   POST /api/campaigns
//  @access  Admin only
// ══════════════════════════════════════════════════════════════════════════
const createCampaign = async (req, res) => {
  try {
    const { name, description, category, goal, deadline, imageUrl } = req.body;

    const campaign = await Campaign.create({
      name,
      description,
      category,
      goal,
      deadline: deadline || null,
      imageUrl:  imageUrl || null,
      createdBy: 2,     
      status:    'Pending',
    });

    return res.status(201).json({
      success: true,
      message: 'Campaign created successfully',
      data: campaign,
    });
  } catch (err) {
    // Sequelize validation errors → friendly messages
    if (err.name === 'SequelizeValidationError') {
      const messages = err.errors.map((e) => e.message);
      return res.status(400).json({ success: false, message: messages });
    }
    console.error('[createCampaign]', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ══════════════════════════════════════════════════════════════════════════
//  @desc    Get all campaigns  (investors see Active only; admins see all)
//  @route   GET /api/campaigns
//  @access  Investor (Active), Admin (all)
// ══════════════════════════════════════════════════════════════════════════
const getAllCampaigns = async (req, res) => {
  try {
    const { limit, offset, page } = paginate(req.query);
    const { search, category, status } = req.query;

    const client = "investor"
    const where = {};

    // Optional filters
    if (category) where.category = category;
    if (search)   where.name = { [Op.iLike]: `%${search}%` };

    const { count, rows } = await Campaign.findAndCountAll({
      where,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
    });

    return res.status(200).json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page,
        pages: Math.ceil(count / limit),
        limit,
      },
    });
  } catch (err) {
    console.error('[getAllCampaigns]', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ══════════════════════════════════════════════════════════════════════════
//  @desc    Get single campaign by ID
//  @route   GET /api/campaigns/:id
//  @access  Investor (Active only), Admin (any)
// ══════════════════════════════════════════════════════════════════════════
const getCampaignById = async (req, res) => {
  try {
    const campaign = await Campaign.findByPk(req.params.id);

    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }

    // Investors can only view Active campaigns
    if (req.user.role === 'investor' && campaign.status !== 'Active') {
      return res.status(403).json({ success: false, message: 'Campaign is not available' });
    }

    return res.status(200).json({ success: true, data: campaign });
  } catch (err) {
    console.error('[getCampaignById]', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ══════════════════════════════════════════════════════════════════════════
//  @desc    Update campaign details
//  @route   PUT /api/campaigns/:id
//  @access  Admin only
// ══════════════════════════════════════════════════════════════════════════
const updateCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findByPk(req.params.id);

    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }

    const allowed = ['name', 'description', 'category', 'goal', 'deadline', 'imageUrl'];
    const updates = {};
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    await campaign.update(updates);

    return res.status(200).json({
      success: true,
      message: 'Campaign updated',
      data: campaign,
    });
  } catch (err) {
    if (err.name === 'SequelizeValidationError') {
      return res.status(400).json({ success: false, message: err.errors.map((e) => e.message) });
    }
    console.error('[updateCampaign]', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ══════════════════════════════════════════════════════════════════════════
//  @desc    Toggle campaign status  (Pending ↔ Active, or set to Closed/Rejected)
//  @route   PATCH /api/campaigns/:id/status
//  @access  Admin only
// ══════════════════════════════════════════════════════════════════════════
const toggleCampaignStatus = async (req, res) => {
  try {
    const campaign = await Campaign.findByPk(req.params.id);

    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }

    const { status } = req.body;

    const validStatuses = ['Pending', 'Active', 'Closed', 'Rejected'];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: `Status must be one of: ${validStatuses.join(', ')}` });
    }

    // If no status passed in body → toggle between Pending and Active
    const newStatus = status || (campaign.status === 'Active' ? 'Pending' : 'Active');

    await campaign.update({ status: newStatus });

    return res.status(200).json({
      success: true,
      message: `Campaign status updated to "${newStatus}"`,
      data: { id: campaign.id, status: campaign.status },
    });
  } catch (err) {
    console.error('[toggleCampaignStatus]', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ══════════════════════════════════════════════════════════════════════════
//  @desc    Soft-delete a campaign
//  @route   DELETE /api/campaigns/:id
//  @access  Admin only
// ══════════════════════════════════════════════════════════════════════════
const deleteCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findByPk(req.params.id);

    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }

    await campaign.destroy(); // soft delete (sets deletedAt because paranoid: true)

    return res.status(200).json({
      success: true,
      message: 'Campaign deleted successfully',
    });
  } catch (err) {
    console.error('[deleteCampaign]', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  createCampaign,
  getAllCampaigns,
  getCampaignById,
  updateCampaign,
  toggleCampaignStatus,
  deleteCampaign,
};