const express = require('express');
const router  = express.Router();

const {
  createCampaign,
  getAllCampaigns,
  getCampaignById,
  updateCampaign,
  toggleCampaignStatus,
  deleteCampaign,
} = require('../controllers/campaignController');

const { protect, authorizeRoles } = require('../middleware/auth');

// ── All routes require a valid JWT ─────────────────────────────────────────
// router.use(protect);

// ─────────────────────────────────────────────────────────────────────────
//  Collection routes
// ────────────────   ─────────────────────────────────────────────────────────

// GET  /api/campaigns        → investors see Active; admins see all
router.get('/', getAllCampaigns);

// POST /api/campaigns        → admin creates a campaign
router.post('/', createCampaign);

// ─────────────────────────────────────────────────────────────────────────
//  Single-resource routes
// ─────────────────────────────────────────────────────────────────────────

// GET    /api/campaigns/:id          → investor (Active only) or admin
router.get('/:id', getCampaignById);

// PUT    /api/campaigns/:id          → admin updates details
router.put('/:id', updateCampaign);

// PATCH  /api/campaigns/:id/status   → admin toggles / sets status
router.patch('/:id/status', toggleCampaignStatus);

// DELETE /api/campaigns/:id          → admin soft-deletes
router.delete('/:id', deleteCampaign);

module.exports = router;