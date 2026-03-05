import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getWalletApi, depositApi, withdrawApi, getTransactionsApi, transferMoneyApi, getWalletStatsApi } from '../services/api';
import toast from 'react-hot-toast';

const Wallet = () => {
  const navigate = useNavigate();
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [stats, setStats] = useState(null);
  const [amount, setAmount] = useState('');
  const [transferData, setTransferData] = useState({ recipientId: '', amount: '', description: '' });
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (!token) {
      toast.error('Please login to access your wallet');
      navigate('/Login');
      return;
    }

    fetchWallet();
    fetchTransactions();
    fetchStats();
  }, [navigate]);

  const fetchWallet = async () => {
    try {
      const res = await getWalletApi();
      setWallet(res.data.data);
    } catch (err) {
      toast.error('Failed to load wallet');
    }
  };

  const fetchTransactions = async () => {
    try {
      const res = await getTransactionsApi();
      setTransactions(res.data.data);
    } catch (err) {
      toast.error('Failed to load transactions');
    }
  };

  const handleDeposit = async () => {
    if (!amount || amount <= 0) return toast.error('Enter valid amount');
    setLoading(true);
    try {
      await depositApi({ amount: parseFloat(amount) });
      toast.success('Deposit successful');
      setAmount('');
      fetchWallet();
      fetchTransactions();
      fetchStats();
    } catch (err) {
      toast.error('Deposit failed');
    }
    setLoading(false);
  };

  const handleWithdraw = async () => {
    if (!amount || amount <= 0) return toast.error('Enter valid amount');
    setLoading(true);
    try {
      await withdrawApi({ amount: parseFloat(amount) });
      toast.success('Withdrawal successful');
      setAmount('');
      fetchWallet();
      fetchTransactions();
      fetchStats();
    } catch (err) {
      toast.error('Withdrawal failed');
    }
    setLoading(false);
  };

  const fetchStats = async () => {
    try {
      const res = await getWalletStatsApi();
      setStats(res.data.data);
    } catch (err) {
      toast.error('Failed to load wallet stats');
    }
  };

  const handleTransfer = async () => {
    if (!transferData.recipientId || !transferData.amount || transferData.amount <= 0) {
      return toast.error('Please fill all transfer details');
    }
    setLoading(true);
    try {
      await transferMoneyApi(transferData);
      toast.success('Transfer successful');
      setTransferData({ recipientId: '', amount: '', description: '' });
      fetchWallet();
      fetchTransactions();
      fetchStats();
    } catch (err) {
      toast.error('Transfer failed');
    }
    setLoading(false);
  };

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">My Wallet</h1>

      {/* Tab Navigation */}
      <div className="flex space-x-4 mb-6 border-b">
        {['overview', 'transactions', 'transfer', 'settings'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`py-2 px-4 capitalize ${activeTab === tab ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-600'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wallet && (
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4">Account Balance</h2>
              <p className="text-3xl font-bold text-green-600">NPR {wallet.balance}</p>
              <p className="text-sm text-gray-600">Account Type: {wallet.accountType}</p>
              <p className="text-sm text-gray-600">Status: {wallet.status}</p>
            </div>
          )}

          {stats && (
            <>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold mb-4">Today's Activity</h2>
                <p className="text-green-600">Deposits: NPR {stats.todayDeposits}</p>
                <p className="text-red-600">Withdrawals: NPR {stats.todayWithdrawals}</p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold mb-4">Limits</h2>
                <p>Daily Limit: NPR {stats.dailyLimit}</p>
                <p>Monthly Limit: NPR {stats.monthlyLimit}</p>
                <p>Monthly Volume: NPR {stats.monthlyVolume}</p>
              </div>
            </>
          )}

          <div className="bg-white p-6 rounded-lg shadow-md md:col-span-2 lg:col-span-3">
            <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
            <div className="flex gap-4">
              <input
                type="number"
                placeholder="Amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="border p-2 flex-1"
              />
              <button
                onClick={handleDeposit}
                disabled={loading}
                className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
              >
                Deposit
              </button>
              <button
                onClick={handleWithdraw}
                disabled={loading}
                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
              >
                Withdraw
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Transactions Tab */}
      {activeTab === 'transactions' && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Transaction History</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Type</th>
                  <th className="text-left p-2">Amount</th>
                  <th className="text-left p-2">Status</th>
                  <th className="text-left p-2">Date</th>
                  <th className="text-left p-2">Description</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id} className="border-b">
                    <td className="p-2 capitalize">{tx.type}</td>
                    <td className={`p-2 ${tx.type === 'withdraw' || tx.type === 'transfer' ? 'text-red-600' : 'text-green-600'}`}>
                      {tx.type === 'withdraw' || tx.type === 'transfer' ? '-' : '+'}NPR {tx.amount}
                    </td>
                    <td className="p-2">
                      <span className={`px-2 py-1 rounded text-xs ${
                        tx.status === 'completed' ? 'bg-green-100 text-green-800' :
                        tx.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {tx.status}
                      </span>
                    </td>
                    <td className="p-2">{new Date(tx.createdAt).toLocaleDateString()}</td>
                    <td className="p-2">{tx.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Transfer Tab */}
      {activeTab === 'transfer' && (
        <div className="bg-white p-6 rounded-lg shadow-md max-w-md">
          <h2 className="text-xl font-semibold mb-4">Transfer Money</h2>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Recipient User ID"
              value={transferData.recipientId}
              onChange={(e) => setTransferData({ ...transferData, recipientId: e.target.value })}
              className="border p-2 w-full rounded"
            />
            <input
              type="number"
              placeholder="Amount"
              value={transferData.amount}
              onChange={(e) => setTransferData({ ...transferData, amount: e.target.value })}
              className="border p-2 w-full rounded"
            />
            <input
              type="text"
              placeholder="Description (optional)"
              value={transferData.description}
              onChange={(e) => setTransferData({ ...transferData, description: e.target.value })}
              className="border p-2 w-full rounded"
            />
            <button
              onClick={handleTransfer}
              disabled={loading}
              className="bg-blue-500 text-white px-6 py-2 rounded w-full hover:bg-blue-600"
            >
              Transfer Money
            </button>
          </div>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && wallet && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Account Settings</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-2">Account Information</h3>
              <p><strong>Account Type:</strong> {wallet.accountType}</p>
              <p><strong>Currency:</strong> {wallet.currency}</p>
              <p><strong>Status:</strong> {wallet.status}</p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Transaction Limits</h3>
              <p><strong>Daily Limit:</strong> NPR {wallet.dailyLimit}</p>
              <p><strong>Monthly Limit:</strong> NPR {wallet.monthlyLimit}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Wallet;