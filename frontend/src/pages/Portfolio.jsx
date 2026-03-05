import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPortfolioApi } from '../services/api';
import toast from 'react-hot-toast';

const Portfolio = () => {
  const navigate = useNavigate();
  const [portfolio, setPortfolio] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (!token) {
      toast.error('Please login to access your portfolio');
      navigate('/Login');
      return;
    }

    fetchPortfolio();
  }, [navigate]);

  const fetchPortfolio = async () => {
    try {
      const res = await getPortfolioApi();
      setPortfolio(res.data.data);
    } catch (err) {
      toast.error('Failed to load portfolio');
    }
  };

  const calculateReturns = () => {
    if (!portfolio) return { totalReturn: 0, percentageReturn: 0 };
    
    // Simplified calculation - in real app, you'd track initial investment vs current value
    const totalReturn = portfolio.totalInvested * 0.15; // Assuming 15% return
    const percentageReturn = (totalReturn / portfolio.totalInvested) * 100;
    
    return { totalReturn, percentageReturn };
  };

  const { totalReturn, percentageReturn } = calculateReturns();

  if (!portfolio) return <div className="flex justify-center items-center h-64"><div className="text-xl">Loading...</div></div>;

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">My Investment Portfolio</h1>

      {/* Tab Navigation */}
      <div className="flex space-x-4 mb-6 border-b">
        {['overview', 'investments', 'performance', 'analytics'].map((tab) => (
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-gray-700">Total Invested</h3>
            <p className="text-3xl font-bold text-blue-600">NPR {portfolio.totalInvested.toLocaleString()}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-gray-700">Active Investments</h3>
            <p className="text-3xl font-bold text-green-600">{portfolio.activeInvestments}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-gray-700">Total Returns</h3>
            <p className="text-3xl font-bold text-green-600">NPR {totalReturn.toLocaleString()}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-gray-700">Return %</h3>
            <p className="text-3xl font-bold text-green-600">+{percentageReturn.toFixed(1)}%</p>
          </div>
        </div>
      )}

      {/* Investments Tab */}
      {activeTab === 'investments' && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">My Investments</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-4">Campaign</th>
                  <th className="text-left p-4">Category</th>
                  <th className="text-left p-4">Amount Invested</th>
                  <th className="text-left p-4">Goal</th>
                  <th className="text-left p-4">Raised</th>
                  <th className="text-left p-4">Status</th>
                  <th className="text-left p-4">Progress</th>
                </tr>
              </thead>
              <tbody>
                {portfolio.investments.map((inv) => {
                  const progress = (inv.campaign.raised / inv.campaign.goal) * 100;
                  return (
                    <tr key={inv.id} className="border-b hover:bg-gray-50">
                      <td className="p-4">
                        <div>
                          <p className="font-semibold">{inv.campaign.name}</p>
                          <p className="text-sm text-gray-600">ID: {inv.campaign.id.slice(0, 8)}...</p>
                        </div>
                      </td>
                      <td className="p-4">{inv.campaign.category}</td>
                      <td className="p-4 font-semibold">NPR {inv.amount.toLocaleString()}</td>
                      <td className="p-4">NPR {inv.campaign.goal.toLocaleString()}</td>
                      <td className="p-4">NPR {inv.campaign.raised.toLocaleString()}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded text-xs ${
                          inv.campaign.status === 'active' ? 'bg-green-100 text-green-800' :
                          inv.campaign.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {inv.campaign.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${Math.min(progress, 100)}%` }}
                          ></div>
                        </div>
                        <p className="text-xs text-gray-600 mt-1">{progress.toFixed(1)}%</p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Performance Tab */}
      {activeTab === 'performance' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Performance Metrics</h2>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span>Total Portfolio Value:</span>
                <span className="font-semibold">NPR {(portfolio.totalInvested + totalReturn).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Invested:</span>
                <span>NPR {portfolio.totalInvested.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Unrealized Gains:</span>
                <span className="text-green-600">NPR {totalReturn.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Return Percentage:</span>
                <span className="text-green-600">+{percentageReturn.toFixed(1)}%</span>
              </div>
              <div className="flex justify-between">
                <span>Active Investments:</span>
                <span>{portfolio.activeInvestments}</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Investment Distribution</h2>
            <div className="space-y-3">
              {portfolio.investments.reduce((acc, inv) => {
                const category = inv.campaign.category;
                acc[category] = (acc[category] || 0) + parseFloat(inv.amount);
                return acc;
              }, {}) && Object.entries(
                portfolio.investments.reduce((acc, inv) => {
                  const category = inv.campaign.category;
                  acc[category] = (acc[category] || 0) + parseFloat(inv.amount);
                  return acc;
                }, {})
              ).map(([category, amount]) => (
                <div key={category} className="flex justify-between">
                  <span>{category}:</span>
                  <span>NPR {amount.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Portfolio Analytics</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">
                {portfolio.investments.length}
              </div>
              <p className="text-gray-600">Total Investments</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-green-600 mb-2">
                {portfolio.activeInvestments}
              </div>
              <p className="text-gray-600">Active Campaigns</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-purple-600 mb-2">
                {((portfolio.totalInvested / portfolio.investments.length) || 0).toLocaleString()}
              </div>
              <p className="text-gray-600">Avg Investment</p>
            </div>
          </div>

          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-4">Investment Timeline</h3>
            <div className="space-y-4">
              {portfolio.investments
                .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
                .map((inv, index) => (
                  <div key={inv.id} className="flex items-center space-x-4">
                    <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="font-semibold">{inv.campaign.name}</p>
                      <p className="text-sm text-gray-600">
                        NPR {inv.amount.toLocaleString()} • {new Date(inv.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Portfolio;