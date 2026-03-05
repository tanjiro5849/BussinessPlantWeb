import axios from 'axios';

// ── Axios instances ────────────────────────────────────────────────────────

const Api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

const ApiFormData = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});

// ── Auth config helper (always reads fresh token) ──────────────────────────
const authConfig = () => ({
  headers: {
    authorization: `Bearer ${localStorage.getItem('token')}`,
  },
});

export default Api;

// ══════════════════════════════════════════════════════════════════════════
//  USER APIs
// ══════════════════════════════════════════════════════════════════════════
export const createUserApi = (data) => Api.post('/api/user/register', data);
export const login         = (data) => Api.post('/api/user/userLogin', data);

// ══════════════════════════════════════════════════════════════════════════
//  CAMPAIGN APIs
// ══════════════════════════════════════════════════════════════════════════

// Admin — create a campaign (JSON body, no file)
export const createCampaignApi = (data) =>
  Api.post('/api/campaigns', data);

// Everyone — get all campaigns (optional query params: page, limit, search, category, status)
export const getAllCampaignsApi = () =>
Api.get('/api/campaigns');

// Everyone — get single campaign by id
export const getCampaignByIdApi = (id) =>
  Api.get(`/api/campaigns/${id}`, authConfig());

// Admin — update campaign details
export const updateCampaignApi = (id, data) =>
  Api.put(`/api/campaigns/${id}`, data, authConfig());

// Admin — toggle or set status  ({ status: 'Active' | 'Pending' | 'Closed' | 'Rejected' })
// If you send an empty object it will auto-toggle Pending ↔ Active
export const toggleCampaignStatusApi = (id, data = {}) =>
  Api.patch(`/api/campaigns/${id}/status`, data, authConfig());

// Admin — delete campaign
export const deleteCampaignApi = (id) =>
  Api.delete(`/api/campaigns/${id}`, authConfig());










// Investor: Create a new investment
export const createInvestmentApi = (data) =>
  Api.post('/api/investments', data, authConfig());

// Investor: Get personal investment history
export const getMyInvestmentsApi = () =>
  Api.get('/api/investments/my', authConfig());

// Investor: Cancel a pending request
export const cancelInvestmentApi = (id) =>
  Api.delete(`/api/investments/${id}`, authConfig());

// Admin: Get all investments (supports filtering via params)
export const getAllInvestmentsApi = (params = {}) =>
  Api.get('/api/investments', { ...authConfig(), params });

// Admin: Get investments for a specific campaign
export const getInvestmentsByCampaignApi = (campaignId) =>
  Api.get(`/api/investments/campaign/${campaignId}`, authConfig());

// Admin: Update status (Accepted/Rejected)
export const updateInvestmentStatusApi = (id, data) =>
  Api.patch(`/api/investments/${id}/status`, data, authConfig());

// ══════════════════════════════════════════════════════════════════════════
//  WALLET APIs
// ══════════════════════════════════════════════════════════════════════════

// Get user's wallet
export const getWalletApi = () => Api.get('/api/wallet', authConfig());

// Deposit money
export const depositApi = (data) => Api.post('/api/wallet/deposit', data, authConfig());

// Withdraw money
export const withdrawApi = (data) => Api.post('/api/wallet/withdraw', data, authConfig());

// Get transaction history
export const getTransactionsApi = () => Api.get('/api/wallet/transactions', authConfig());

// Get portfolio
export const getPortfolioApi = () => Api.get('/api/wallet/portfolio', authConfig());

// Transfer money
export const transferMoneyApi = (data) => Api.post('/api/wallet/transfer', data, authConfig());

// Get wallet statistics
export const getWalletStatsApi = () => Api.get('/api/wallet/stats', authConfig());

// ══════════════════════════════════════════════════════════════════════════
//  PROFILE APIs
// ══════════════════════════════════════════════════════════════════════════

// Get user profile
export const getProfileApi = () => Api.get('/api/user/profile', authConfig());

// Update user profile
export const updateProfileApi = (data) => Api.put('/api/user/profile', data, authConfig());