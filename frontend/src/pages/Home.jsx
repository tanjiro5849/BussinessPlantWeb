import React from 'react';

export default function BusinessPlantLandingPage() {
  const handleNavigation = (path) => {
    console.log(`Navigating to: ${path}`);
    alert(`Navigation to ${path} - In production, this would route to the actual page`);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-white shadow-sm px-6 py-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button onClick={() => handleNavigation('/')} className="flex items-center cursor-pointer group transition-all duration-300 hover:scale-105">
            <div className="bg-emerald-600 rounded-xl p-2.5 mr-3 group-hover:bg-emerald-700 transition-all duration-300 group-hover:rotate-12 group-hover:shadow-lg">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C12 2 10 4 10 7C10 8.5 10.5 9.5 11 10C11 10 9 10 9 12C9 13.5 9.5 14.5 10 15C10 15 12 16 12 19V22M12 2C12 2 14 4 14 7C14 8.5 13.5 9.5 13 10C13 10 15 10 15 12C15 13.5 14.5 14.5 14 15C14 15 12 16 12 19M8 20C7 20 6 19 6 17.5C6 16 7 15 8 15M16 20C17 20 18 19 18 17.5C18 16 17 15 16 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
              </svg>
            </div>
            <h1 className="text-xl font-bold text-gray-900">
              Business<span className="text-emerald-600 group-hover:text-emerald-700 transition-colors duration-300">Plant</span>
            </h1>
          </button>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => handleNavigation('/browse-businesses')}
              className="text-gray-700 hover:text-emerald-600 transition-all duration-300 font-medium relative after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 hover:after:w-full after:bg-emerald-600 after:transition-all after:duration-300"
            >
              Browse Businesses
            </button>
            <button 
              onClick={() => handleNavigation('/signin')}
              className="text-gray-700 hover:text-emerald-600 transition-all duration-300 font-medium px-4 relative after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 hover:after:w-full after:bg-emerald-600 after:transition-all after:duration-300"
            >
              Sign In
            </button>
            <button 
              onClick={() => handleNavigation('/signup')}
              className="bg-emerald-600 text-white px-5 py-2 rounded-lg hover:bg-emerald-700 transition-all duration-300 font-medium hover:shadow-lg hover:scale-105 active:scale-95"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gray-50 px-6 py-16">
        <div className="max-w-6xl mx-auto text-center">
          <div className="inline-flex items-center bg-emerald-50 text-emerald-700 px-4 py-2 rounded-full mb-6 border border-emerald-100">
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C12 2 10 4 10 7C10 8.5 10.5 9.5 11 10C11 10 9 10 9 12C9 13.5 9.5 14.5 10 15C10 15 12 16 12 19V22M12 2C12 2 14 4 14 7C14 8.5 13.5 9.5 13 10C13 10 15 10 15 12C15 13.5 14.5 14.5 14 15C14 15 12 16 12 19M8 20C7 20 6 19 6 17.5C6 16 7 15 8 15M16 20C17 20 18 19 18 17.5C18 16 17 15 16 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
            </svg>
            <span className="font-medium text-sm">Crowdfunding for Everyone</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-gray-900 leading-tight">
            Invest in Real Businesses,
            <br />
            <span className="text-emerald-600">Earn Real Returns</span>
          </h1>
          
          <p className="text-lg text-gray-600 mb-3 max-w-3xl mx-auto">
            BusinessPlant connects everyday investors with promising businesses.
          </p>
          <p className="text-lg text-gray-600 mb-10 max-w-3xl mx-auto">
            Fund entrepreneurs, earn interest on loans, and grow together.
          </p>
          
          <div className="flex items-center justify-center gap-4 mb-16">
            <button 
              onClick={() => handleNavigation('/start-investing')}
              className="bg-emerald-600 text-white px-7 py-3.5 rounded-lg hover:bg-emerald-700 transition-all duration-300 flex items-center gap-2 font-semibold shadow-sm hover:shadow-xl hover:scale-105 active:scale-95 group"
            >
              Start Investing
              <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
            <button 
              onClick={() => handleNavigation('/list-business')}
              className="bg-white text-gray-900 px-7 py-3.5 rounded-lg border border-gray-300 hover:bg-gray-50 transition-all duration-300 font-semibold hover:border-emerald-600 hover:text-emerald-600 hover:shadow-lg hover:scale-105 active:scale-95"
            >
              List Your Business
            </button>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div>
              <div className="text-4xl md:text-5xl font-bold text-emerald-600 mb-2">$1M+</div>
              <div className="text-gray-600 font-medium">Total Funded</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold text-emerald-600 mb-2">500+</div>
              <div className="text-gray-600 font-medium">Businesses</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold text-emerald-600 mb-2">10K+</div>
              <div className="text-gray-600 font-medium">Investors</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="px-6 py-16 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">How It Works</h2>
            <p className="text-lg text-gray-600">
              Whether you're looking to invest or seeking funding, BusinessPlant makes it simple.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            {/* For Investors */}
            <div className="bg-emerald-50 rounded-2xl p-8 border border-emerald-100 hover:shadow-xl hover:scale-105 transition-all duration-300 hover:border-emerald-300 cursor-pointer group">
              <div className="flex items-center mb-8">
                <div className="bg-emerald-100 rounded-xl p-3 mr-3 group-hover:bg-emerald-600 transition-all duration-300 group-hover:scale-110">
                  <svg className="w-7 h-7 text-emerald-600 group-hover:text-white transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 group-hover:text-emerald-600 transition-colors duration-300">For Investors</h3>
              </div>
              
              <div className="space-y-5">
                <div className="flex items-start">
                  <div className="bg-emerald-600 text-white rounded-full w-7 h-7 flex items-center justify-center font-bold text-sm mr-4 flex-shrink-0 mt-0.5">
                    1
                  </div>
                  <p className="text-gray-700 leading-relaxed">Browse verified business listings</p>
                </div>
                <div className="flex items-start">
                  <div className="bg-emerald-600 text-white rounded-full w-7 h-7 flex items-center justify-center font-bold text-sm mr-4 flex-shrink-0 mt-0.5">
                    2
                  </div>
                  <p className="text-gray-700 leading-relaxed">Review documents and loan terms</p>
                </div>
                <div className="flex items-start">
                  <div className="bg-emerald-600 text-white rounded-full w-7 h-7 flex items-center justify-center font-bold text-sm mr-4 flex-shrink-0 mt-0.5">
                    3
                  </div>
                  <p className="text-gray-700 leading-relaxed">Invest any amount you choose</p>
                </div>
                <div className="flex items-start">
                  <div className="bg-emerald-600 text-white rounded-full w-7 h-7 flex items-center justify-center font-bold text-sm mr-4 flex-shrink-0 mt-0.5">
                    4
                  </div>
                  <p className="text-gray-700 leading-relaxed">Earn interest on your investment</p>
                </div>
              </div>
            </div>
            
            {/* For Business Owners */}
            <div className="bg-amber-50 rounded-2xl p-8 border border-amber-100 hover:shadow-xl hover:scale-105 transition-all duration-300 hover:border-amber-300 cursor-pointer group">
              <div className="flex items-center mb-8">
                <div className="bg-amber-100 rounded-xl p-3 mr-3 group-hover:bg-amber-600 transition-all duration-300 group-hover:scale-110">
                  <svg className="w-7 h-7 text-amber-600 group-hover:text-white transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 group-hover:text-amber-600 transition-colors duration-300">For Business Owners</h3>
              </div>
              
              <div className="space-y-5">
                <div className="flex items-start">
                  <div className="bg-amber-600 text-white rounded-full w-7 h-7 flex items-center justify-center font-bold text-sm mr-4 flex-shrink-0 mt-0.5">
                    1
                  </div>
                  <p className="text-gray-700 leading-relaxed">Create your business profile</p>
                </div>
                <div className="flex items-start">
                  <div className="bg-amber-600 text-white rounded-full w-7 h-7 flex items-center justify-center font-bold text-sm mr-4 flex-shrink-0 mt-0.5">
                    2
                  </div>
                  <p className="text-gray-700 leading-relaxed">Upload verification documents</p>
                </div>
                <div className="flex items-start">
                  <div className="bg-amber-600 text-white rounded-full w-7 h-7 flex items-center justify-center font-bold text-sm mr-4 flex-shrink-0 mt-0.5">
                    3
                  </div>
                  <p className="text-gray-700 leading-relaxed">Set your loan terms and interest rate</p>
                </div>
                <div className="flex items-start">
                  <div className="bg-amber-600 text-white rounded-full w-7 h-7 flex items-center justify-center font-bold text-sm mr-4 flex-shrink-0 mt-0.5">
                    4
                  </div>
                  <p className="text-gray-700 leading-relaxed">Receive funding from multiple investors</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Section */}
      <section className="px-6 py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">Why Choose BusinessPlant</h2>
            <p className="text-lg text-gray-600">
              We're building a more accessible investment ecosystem
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-10">
            <div className="text-center group cursor-pointer">
              <div className="bg-emerald-50 rounded-2xl p-5 w-20 h-20 mx-auto mb-6 flex items-center justify-center border border-emerald-100 group-hover:bg-emerald-600 group-hover:scale-110 group-hover:shadow-lg transition-all duration-300">
                <svg className="w-10 h-10 text-emerald-600 group-hover:text-white transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-900 group-hover:text-emerald-600 transition-colors duration-300">Verified Businesses</h3>
              <p className="text-gray-600 leading-relaxed">
                All businesses upload verification documents for transparency and trust.
              </p>
            </div>
            
            <div className="text-center group cursor-pointer">
              <div className="bg-emerald-50 rounded-2xl p-5 w-20 h-20 mx-auto mb-6 flex items-center justify-center border border-emerald-100 group-hover:bg-emerald-600 group-hover:scale-110 group-hover:shadow-lg transition-all duration-300">
                <svg className="w-10 h-10 text-emerald-600 group-hover:text-white transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-900 group-hover:text-emerald-600 transition-colors duration-300">Competitive Returns</h3>
              <p className="text-gray-600 leading-relaxed">
                Earn interest rates set by businesses, often higher than traditional savings.
              </p>
            </div>
            
            <div className="text-center group cursor-pointer">
              <div className="bg-emerald-50 rounded-2xl p-5 w-20 h-20 mx-auto mb-6 flex items-center justify-center border border-emerald-100 group-hover:bg-emerald-600 group-hover:scale-110 group-hover:shadow-lg transition-all duration-300">
                <svg className="w-10 h-10 text-emerald-600 group-hover:text-white transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-900 group-hover:text-emerald-600 transition-colors duration-300">Direct Impact</h3>
              <p className="text-gray-600 leading-relaxed">
                Your investment directly helps real entrepreneurs grow their businesses.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-16 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="bg-emerald-600 rounded-3xl p-12 md:p-16 text-center text-white shadow-lg">
            <h2 className="text-4xl md:text-5xl font-bold mb-5">Ready to Start Your Journey?</h2>
            <p className="text-lg md:text-xl mb-8 opacity-95">
              Join thousands of investors and entrepreneurs on BusinessPlant today.
            </p>
            <button 
              onClick={() => handleNavigation('/signup')}
              className="inline-flex items-center bg-white text-emerald-600 px-8 py-4 rounded-lg hover:bg-gray-100 transition-all duration-300 font-semibold gap-2 shadow-md hover:shadow-2xl hover:scale-110 active:scale-95 group"
            >
              Create Free Account
              <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-200 px-6 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-10 mb-10">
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
    </div>
  );
}