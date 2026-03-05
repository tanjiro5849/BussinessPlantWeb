import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProfileApi, updateProfileApi } from '../services/api';
import toast from 'react-hot-toast';

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
    dateOfBirth: '',
    bankName: '',
    accountNumber: '',
    ifscCode: ''
  });

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (!token) {
      toast.error('Please login to access your profile');
      navigate('/Login');
      return;
    }

    fetchProfile();
  }, [navigate]);

  const fetchProfile = async () => {
    try {
      const res = await getProfileApi();
      setUser(res.data.data);
      setFormData({
        username: res.data.data.username || '',
        email: res.data.data.email || '',
        firstName: res.data.data.firstName || '',
        lastName: res.data.data.lastName || '',
        phone: res.data.data.phone || '',
        address: res.data.data.address || '',
        dateOfBirth: res.data.data.dateOfBirth ? res.data.data.dateOfBirth.split('T')[0] : '',
        bankName: res.data.data.bankName || '',
        accountNumber: res.data.data.accountNumber || '',
        ifscCode: res.data.data.ifscCode || ''
      });
    } catch (err) {
      toast.error('Failed to load profile');
    }
  };

  const handleUpdate = async () => {
    try {
      await updateProfileApi(formData);
      toast.success('Profile updated');
      setEditMode(false);
      fetchProfile();
    } catch (err) {
      toast.error('Update failed');
    }
  };

  if (!user) return <div>Loading...</div>;

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">My Profile</h1>

      <div className="bg-white p-6 rounded-lg shadow-md">
        {editMode ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Username</label>
              <input
                type="text"
                placeholder="Username"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className="border p-2 w-full rounded"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="border p-2 w-full rounded"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">First Name</label>
              <input
                type="text"
                placeholder="First Name"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="border p-2 w-full rounded"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Last Name</label>
              <input
                type="text"
                placeholder="Last Name"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="border p-2 w-full rounded"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Phone</label>
              <input
                type="tel"
                placeholder="Phone Number"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="border p-2 w-full rounded"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Date of Birth</label>
              <input
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                className="border p-2 w-full rounded"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2">Address</label>
              <textarea
                placeholder="Address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="border p-2 w-full rounded h-20"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Bank Name</label>
              <input
                type="text"
                placeholder="Bank Name"
                value={formData.bankName}
                onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                className="border p-2 w-full rounded"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Account Number</label>
              <input
                type="text"
                placeholder="Account Number"
                value={formData.accountNumber}
                onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                className="border p-2 w-full rounded"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">IFSC Code</label>
              <input
                type="text"
                placeholder="IFSC Code"
                value={formData.ifscCode}
                onChange={(e) => setFormData({ ...formData, ifscCode: e.target.value })}
                className="border p-2 w-full rounded"
              />
            </div>
            <div className="md:col-span-2 flex gap-4 mt-4">
              <button onClick={handleUpdate} className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600">
                Save Changes
              </button>
              <button onClick={() => setEditMode(false)} className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600">
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Personal Information</h3>
                <div className="space-y-3">
                  <p><strong>Username:</strong> {user.username}</p>
                  <p><strong>Email:</strong> {user.email}</p>
                  <p><strong>Full Name:</strong> {user.firstName} {user.lastName}</p>
                  <p><strong>Phone:</strong> {user.phone || 'Not provided'}</p>
                  <p><strong>Date of Birth:</strong> {user.dateOfBirth ? new Date(user.dateOfBirth).toLocaleDateString() : 'Not provided'}</p>
                  <p><strong>Address:</strong> {user.address || 'Not provided'}</p>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-4">Account & Banking</h3>
                <div className="space-y-3">
                  <p><strong>Role:</strong> {user.role}</p>
                  <p><strong>Verification Status:</strong> {user.isVerified ? 'Verified' : 'Pending'}</p>
                  <p><strong>KYC Status:</strong> {user.kycStatus}</p>
                  <p><strong>Bank Name:</strong> {user.bankName || 'Not provided'}</p>
                  <p><strong>Account Number:</strong> {user.accountNumber || 'Not provided'}</p>
                  <p><strong>IFSC Code:</strong> {user.ifscCode || 'Not provided'}</p>
                </div>
              </div>
            </div>
            <button onClick={() => setEditMode(true)} className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600">
              Edit Profile
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;