import React from 'react';
import { 
  Sprout, 
  ChevronRight, 
  ArrowRight, 
  TrendingUp, 
  Users, 
  CircleDollarSign, 
  FileCheck, 
  Clock, 
  ShieldCheck, 
  Zap,
  Building2,
  Utensils,
  Dumbbell
} from 'lucide-react';

export default function BusinessPlantLandingPage() {
  
  // Dummy navigation handler - replace with your actual router logic (e.g., useNavigate)
  const handleNavigation = (path) => {
    console.log(`Navigating to: ${path}`);
    // window.location.href = path; 
  };

  return (
    <div className="min-h-screen bg-white flex flex-col w-full font-sans antialiased text-slate-900">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-50 px-6 py-16 md:py-24 flex items-center justify-center w-full">
        {/* Background Decorative Element */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-emerald-100/40 via-transparent to-transparent -z-10" />

        <div className="max-w-6xl mx-auto text-center w-full">
          <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-full mb-6 border border-emerald-100 shadow-sm">
            <Sprout size={18} />
            <span className="font-semibold text-sm tracking-tight">Crowdfunding for Everyone</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-black mb-6 text-slate-900 leading-[1.1] tracking-tight">
            Invest in Real Businesses,<br />
            <span className="text-emerald-600">Earn Real Returns</span>
          </h1>
          
          <p className="text-lg md:text-xl text-slate-600 mb-8 max-w-2xl mx-auto leading-relaxed">
            BusinessPlant connects everyday investors with promising businesses. Fund entrepreneurs, earn interest, and grow together.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <button 
              onClick={() => handleNavigation('/browse-businesses')}
              className="w-full sm:w-auto bg-emerald-600 text-white px-8 py-4 rounded-2xl hover:bg-emerald-700 transition-all duration-300 flex items-center justify-center gap-2 font-bold shadow-lg shadow-emerald-200 hover:scale-105 active:scale-95 group text-lg"
            >
              Start Investing
              <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button 
              onClick={() => handleNavigation('/list-business')}
              className="w-full sm:w-auto bg-white text-slate-700 px-8 py-4 rounded-2xl border border-slate-200 hover:bg-slate-50 transition-all duration-300 font-bold hover:border-emerald-600 hover:text-emerald-600 hover:shadow-md hover:scale-105 active:scale-95 text-lg"
            >
              List Your Business
            </button>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-4xl mx-auto border-t border-slate-200 pt-12">
            <div className="flex flex-col items-center">
              <div className="text-4xl md:text-5xl font-black text-slate-900 mb-1">NPR 100M+</div>
              <div className="text-slate-500 font-medium uppercase tracking-wider text-xs">Total Funded</div>
            </div>
            <div className="flex flex-col items-center">
              <div className="text-4xl md:text-5xl font-black text-slate-900 mb-1">500+</div>
              <div className="text-slate-500 font-medium uppercase tracking-wider text-xs">Verified Businesses</div>
            </div>
            <div className="flex flex-col items-center">
              <div className="text-4xl md:text-5xl font-black text-slate-900 mb-1">10K+</div>
              <div className="text-slate-500 font-medium uppercase tracking-wider text-xs">Active Investors</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-6 py-20 bg-white w-full">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black mb-4 text-slate-900">How It Works</h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">Simple, transparent, and built for growth.</p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            {/* Investors */}
            <div className="bg-slate-50 rounded-[2rem] p-10 border border-slate-100 hover:shadow-2xl hover:shadow-emerald-900/5 transition-all duration-500 group">
              <div className="flex items-center gap-4 mb-8">
                <div className="bg-emerald-600 rounded-2xl p-4 text-white shadow-lg shadow-emerald-200 group-hover:rotate-6 transition-transform">
                  <CircleDollarSign size={28} />
                </div>
                <h3 className="text-2xl font-black text-slate-900">For Investors</h3>
              </div>
              <div className="space-y-6">
                {[
                  "Browse verified business listings",
                  "Review documents and loan terms",
                  "Invest any amount you choose",
                  "Earn monthly interest returns"
                ].map((step, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm">
                      {i + 1}
                    </span>
                    <p className="text-slate-600 font-medium">{step}</p>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Business Owners */}
            <div className="bg-slate-50 rounded-[2rem] p-10 border border-slate-100 hover:shadow-2xl hover:shadow-orange-900/5 transition-all duration-500 group">
              <div className="flex items-center gap-4 mb-8">
                <div className="bg-orange-500 rounded-2xl p-4 text-white shadow-lg shadow-orange-200 group-hover:-rotate-6 transition-transform">
                  <Building2 size={28} />
                </div>
                <h3 className="text-2xl font-black text-slate-900">For Businesses</h3>
              </div>
              <div className="space-y-6">
                {[
                  "Create your professional profile",
                  "Upload verification documents",
                  "Set your own loan terms",
                  "Receive funding from the community"
                ].map((step, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center font-bold text-sm">
                      {i + 1}
                    </span>
                    <p className="text-slate-600 font-medium">{step}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Businesses */}
      <section className="px-6 py-20 bg-slate-50 w-full">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <h2 className="text-4xl md:text-5xl font-black mb-2 text-slate-900">Featured Opportunities</h2>
              <p className="text-slate-500 font-medium">Hand-picked businesses ready for investment</p>
            </div>
            <button 
              onClick={() => handleNavigation('/browse-businesses')}
              className="text-emerald-600 hover:text-emerald-700 font-bold flex items-center gap-2 transition-all hover:translate-x-1"
            >
              View All Businesses <ArrowRight size={20} />
            </button>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <BusinessCard 
              category="Food & Beverage" 
              name="GreenLeaf Organics" 
              desc="Sustainable organic farm delivering fresh produce directly to consumers."
              progress={56.7}
              raised="42.5K"
              goal="75K"
              interest="8.5"
              months="24"
              icon={<Utensils size={40} className="text-emerald-600" />}
              color="bg-emerald-100"
            />
            <BusinessCard 
              category="Technology" 
              name="TechRepair Hub" 
              desc="Professional device repair service with same-day turnaround."
              progress={56}
              raised="28K"
              goal="50K"
              interest="7.5"
              months="18"
              icon={<Zap size={40} className="text-blue-600" />}
              color="bg-blue-100"
            />
            <BusinessCard 
              category="Health & Wellness" 
              name="Urban Fitness" 
              desc="Boutique fitness studio offering personalized training and classes."
              progress={55.8}
              raised="67K"
              goal="120K"
              interest="8.0"
              months="36"
              icon={<Dumbbell size={40} className="text-orange-600" />}
              color="bg-orange-100"
            />
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="px-6 py-24 bg-white w-full">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-12">
          <FeatureItem 
            icon={<ShieldCheck className="text-emerald-600" size={32} />} 
            title="Verified Businesses"
            desc="Strict due diligence and document verification for every listing."
          />
          <FeatureItem 
            icon={<TrendingUp className="text-emerald-600" size={32} />} 
            title="Better Returns"
            desc="Earn competitive interest rates that beat traditional savings accounts."
          />
          <FeatureItem 
            icon={<Users className="text-emerald-600" size={32} />} 
            title="Direct Impact"
            desc="Watch your money fuel local growth and create real-world jobs."
          />
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-20 bg-white w-full">
        <div className="max-w-5xl mx-auto">
          <div className="bg-slate-900 rounded-[3rem] p-12 md:p-20 text-center text-white relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-600/20 blur-[100px] -z-0" />
            <h2 className="text-4xl md:text-5xl font-black mb-6 relative z-10">Ready to grow your wealth?</h2>
            <p className="text-lg md:text-xl mb-10 text-slate-400 max-w-xl mx-auto relative z-10">
              Join 10,000+ investors and start building your business-backed portfolio today.
            </p>
            <button 
              onClick={() => handleNavigation('/signup')}
              className="relative z-10 inline-flex items-center bg-emerald-500 text-white px-10 py-5 rounded-2xl hover:bg-emerald-400 transition-all duration-300 font-bold gap-2 shadow-xl shadow-emerald-900/20 hover:scale-105 active:scale-95 group text-lg"
            >
              Get Started Now
              <ArrowRight size={22} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

// Helper Components for cleaner code
function BusinessCard({ category, name, desc, progress, raised, goal, interest, months, icon, color }) {
  return (
    <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 group">
      <div className={`aspect-video ${color} flex items-center justify-center relative`}>
        <div className="group-hover:scale-110 transition-transform duration-500">{icon}</div>
      </div>
      <div className="p-8">
        <span className="text-xs font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-widest">{category}</span>
        <h3 className="text-2xl font-black text-slate-900 mt-3 mb-2">{name}</h3>
        <p className="text-slate-500 text-sm mb-6 line-clamp-2 leading-relaxed">{desc}</p>
        
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs font-bold text-slate-400 uppercase mb-2">
              <span>Raised</span>
              <span className="text-slate-900">NPR {raised} / {goal}</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div className="bg-emerald-500 h-full rounded-full transition-all duration-1000" style={{width: `${progress}%`}}></div>
            </div>
          </div>
          
          <div className="flex justify-between items-center pt-4 border-t border-slate-50">
            <div className="flex items-center gap-1.5 text-emerald-600 font-black">
              <TrendingUp size={16} />
              <span>{interest}% Int.</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-400 font-bold text-sm">
              <Clock size={16} />
              <span>{months} Mo.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FeatureItem({ icon, title, desc }) {
  return (
    <div className="flex flex-col items-center text-center group">
      <div className="mb-6 p-5 bg-slate-50 rounded-3xl border border-slate-100 group-hover:bg-emerald-600 group-hover:text-white group-hover:scale-110 group-hover:shadow-xl group-hover:shadow-emerald-200 transition-all duration-300">
        {icon}
      </div>
      <h3 className="text-xl font-black mb-3 text-slate-900">{title}</h3>
      <p className="text-slate-500 leading-relaxed font-medium">{desc}</p>
    </div>
  );
}