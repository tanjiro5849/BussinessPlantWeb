import React, { useState } from 'react';
import { Eye, EyeOff, Leaf, Loader2 } from 'lucide-react';
import businessHero from "../assets/register.jpg"; // Keep your existing asset
import { login } from '../services/api';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const validate = () => {
    if (!formData.email.trim()) {
      toast.error('Email is required');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Please enter a valid business email');
      return false;
    }
    if (!formData.password) {
      toast.error('Password is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    try {
      const response = await login({
        email: formData.email,
        password: formData.password,
      });

      if (response?.data?.success) {
        const userData = response?.data?.user;
        const storage = formData.rememberMe ? localStorage : sessionStorage;
        
        storage.setItem('token', response?.data?.token);
        storage.setItem('user', JSON.stringify(userData));

        toast.success(`Welcome back, ${userData.fullName || 'Partner'}!`);

        // BusinessPlant Traffic Cop: Route based on role
        setTimeout(() => {
          if (userData?.role === 'investor' || userData?.role === 'user') {
            navigate('/portfolio'); // Default to portfolio for investors
          } else if (userData?.role === 'admin') {
            navigate('/admin-dashboard');
          } else {
            navigate('/');
          }
        }, 800);

      } else {
        toast.error(response?.data?.message || 'Login failed');
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Invalid credentials");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen flex items-center justify-center p-4 bg-[#f8fafc]">
      {/* Background Decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-green-100 rounded-full blur-3xl opacity-50"></div>
        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-emerald-100 rounded-full blur-3xl opacity-50"></div>
      </div>

      <div className="relative w-full max-w-5xl h-full grid md:grid-cols-2 bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
        
        {/* Left Side: Form */}
        <div className="p-8 md:p-14 flex flex-col justify-center h-full">
          <div className="mb-10 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2 mb-4">
               <div className="p-2 bg-green-600 rounded-lg">
                <Leaf className="text-white" size={24} />
               </div>
               <span className="text-2xl font-bold tracking-tight text-gray-900">
                 Business<span className="text-green-600">Plant</span>
               </span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Grow Together</h1>
            <p className="text-gray-500">Access your investment portal or startup hub.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Business Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="name@company.com"
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500/20 focus:border-green-600 transition-all outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500/20 focus:border-green-600 transition-all outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-green-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center group cursor-pointer">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500 cursor-pointer"
                />
                <span className="ml-2 text-sm text-gray-600 group-hover:text-gray-900 transition-colors">Remember device</span>
              </label>
              <button 
                type="button"
                onClick={() => navigate('/forgot-password')}
                className="text-sm text-green-600 hover:text-green-700 font-semibold transition-colors"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              onClick={() => navigate('/Home')}
              disabled={isLoading}
              className="w-full bg-green-600 text-white py-4 rounded-xl font-bold hover:bg-green-700 transition-all shadow-lg shadow-green-200 active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'Sign In to Dashboard'}
            </button>

            <p className="text-center text-sm text-gray-500">
              New to BusinessPlant?{' '}
              <button 
                type="button"
                onClick={() => navigate('/')}
                className="text-green-600 hover:text-green-700 font-bold underline-offset-4 hover:underline transition-all"
              >
                Create an account
              </button>
            </p>
          </form>
        </div>

        {/* Right Side: Image/Branding */}
        <div className="hidden md:block relative bg-green-900 h-full">
          <img 
            src={businessHero} 
            alt="Business collaboration" 
            className="absolute inset-0 w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-green-900/90 via-green-900/20 to-transparent"></div>
          <div className="absolute bottom-12 left-12 right-12 text-white">
            <blockquote className="text-xl font-medium italic border-l-4 border-green-500 pl-4">
              "Every great business starts with a single seed of an idea. We provide the soil and water."
            </blockquote>
            <p className="mt-4 text-green-300 font-semibold">— The BusinessPlant Team</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;