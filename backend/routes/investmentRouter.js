const express = require('express');
const router  = express.Router();

const {
  createInvestment,
  getMyInvestments,
  getAllInvestments,
  getInvestmentsByCampaign,
  updateInvestmentStatus,
  cancelInvestment,
} = require('../controllers/investmentController');

const { protect, authorizeRoles } = require('../middleware/auth');

// ─────────────────────────────────────────────────────────────────────────
//  Investor routes
// ─────────────────────────────────────────────────────────────────────────

// POST   /api/investments              → investor submits investment request
router.post('/' , protect, createInvestment);

// GET    /api/investments/my           → investor sees their own investments
router.get('/my', protect, getMyInvestments);

// DELETE /api/investments/:id          → investor cancels a Pending request
router.delete('/:id', protect, cancelInvestment);

// ─────────────────────────────────────────────────────────────────────────
//  Admin routes
// ─────────────────────────────────────────────────────────────────────────

// GET    /api/investments                          → all investments (filterable)
router.get('/', protect, authorizeRoles('admin'), getAllInvestments);

// GET    /api/investments/campaign/:campaignId     → investments for one campaign
router.get('/campaign/:campaignId', protect, authorizeRoles('admin'), getInvestmentsByCampaign);

// PATCH  /api/investments/:id/status              → accept or reject
router.patch('/:id/status', protect, authorizeRoles('admin'), updateInvestmentStatus);

module.exports = router;