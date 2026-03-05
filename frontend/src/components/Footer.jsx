import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Footer() {
  const navigate = useNavigate();

  const handleNavigation = (path) => {
    if (!path) return;
    navigate(path);
  };

  return (
    <footer className="bg-white border-t border-gray-200 w-full">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center mb-4">
              <div className="bg-emerald-600 rounded-xl p-2 mr-3">
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C12 2 10 4 10 7C10 8.5 10.5 9.5 11 10C11 10 9 10 9 12C9 13.5 9.5 14.5 10 15C10 15 12 16 12 19V22M12 2C12 2 14 4 14 7C14 8.5 13.5 9.5 13 10C13 10 15 10 15 12C15 13.5 14.5 14.5 14 15C14 15 12 16 12 19M8 20C7 20 6 19 6 17.5C6 16 7 15 8 15M16 20C17 20 18 19 18 17.5C18 16 17 15 16 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-900">
                Business<span className="text-emerald-600">Plant</span>
              </h3>
            </div>
            <p className="text-gray-600 mb-2 leading-relaxed">
              Connecting everyday investors with promising businesses.
            </p>
            <p className="text-gray-600 leading-relaxed">
              Invest in real businesses, earn real returns.
            </p>
          </div>
          
          <div>
            <h4 className="font-bold text-gray-900 mb-4">Platform</h4>
            <div className="space-y-3">
              <button 
                onClick={() => handleNavigation('/browse-businesses')}
                className="block text-gray-600 hover:text-emerald-600 transition-all duration-300 text-left hover:translate-x-2"
              >
                Browse Businesses
              </button>
              <button 
                onClick={() => handleNavigation('/list-business')}
                className="block text-gray-600 hover:text-emerald-600 transition-all duration-300 text-left hover:translate-x-2"
              >
                List Your Business
              </button>
              <button 
                onClick={() => handleNavigation('/dashboard')}
                className="block text-gray-600 hover:text-emerald-600 transition-all duration-300 text-left hover:translate-x-2"
              >
                Dashboard
              </button>
            </div>
          </div>
          
          <div>
            <h4 className="font-bold text-gray-900 mb-4">Support</h4>
            <div className="space-y-3">
              <button 
                onClick={() => handleNavigation('/help-center')}
                className="block text-gray-600 hover:text-emerald-600 transition-all duration-300 text-left hover:translate-x-2"
              >
                Help Center
              </button>
              <button 
                onClick={() => handleNavigation('/terms-of-service')}
                className="block text-gray-600 hover:text-emerald-600 transition-all duration-300 text-left hover:translate-x-2"
              >
                Terms of Service
              </button>
              <button 
                onClick={() => handleNavigation('/privacy-policy')}
                className="block text-gray-600 hover:text-emerald-600 transition-all duration-300 text-left hover:translate-x-2"
              >
                Privacy Policy
              </button>
            </div>
          </div>
        </div>
        
        <div className="border-t border-gray-300 pt-8 text-center text-gray-600">
          © 2026 BusinessPlant. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
