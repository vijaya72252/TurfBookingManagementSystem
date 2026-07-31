import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Trophy, Sparkles, Flame, ArrowRight, Zap, Star } from 'lucide-react';

const Home = () => {
  return (
    <div className="relative overflow-hidden min-h-screen bg-pitch-950 text-slate-100">
      {/* Background glow spots */}
      <div className="absolute top-10 left-10 glow-spot-mint opacity-40"></div>
      <div className="absolute top-1/3 right-10 glow-spot-volt opacity-30"></div>
      <div className="absolute bottom-20 left-1/3 glow-spot-cyan opacity-25"></div>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 sm:pt-20 sm:pb-32 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-8 text-left">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 bg-neon-mint/10 border border-neon-mint/30 rounded-full shadow-neon-mint">
              <Sparkles className="h-4 w-4 text-neon-mint animate-pulse" />
              <span className="text-xs font-black uppercase tracking-widest text-neon-mint">
                Next-Gen Turf Booking Platform
              </span>
            </div>
            
            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight">
              Dominate The Pitch. <br />
              <span className="text-gradient-volt">
                Book Stadium Turfs Instantly.
              </span>
            </h1>

            <p className="text-lg text-slate-300 leading-relaxed max-w-xl">
              Experience playing under professional HD floodlights. Reserve hourly slots with zero friction, real-time availability, and guaranteed pitch bounce.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
              <Link
                to="/listings"
                className="btn-neon-primary px-8 h-14 flex items-center justify-center space-x-2 text-base font-black rounded-2xl"
              >
                <span>Book Slot Now</span>
                <ArrowRight className="h-5 w-5 stroke-[2.5]" />
              </Link>
              <Link
                to="/register?role=owner"
                className="btn-glass px-8 h-14 flex items-center justify-center space-x-2 text-base rounded-2xl"
              >
                <span>Register Your Turf</span>
              </Link>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-neon-mint/15 max-w-lg">
              <div>
                <p className="text-3xl font-black text-neon-mint">50+</p>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">Active Arenas</p>
              </div>
              <div>
                <p className="text-3xl font-black text-neon-volt">10K+</p>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">Matches Played</p>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center space-x-1">
                  <p className="text-3xl font-black text-neon-amber">4.9</p>
                  <Star className="h-5 w-5 fill-neon-amber text-neon-amber" />
                </div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">Player Rating</p>
              </div>
            </div>
          </div>

          {/* Hero Right Banner Image */}
          <div className="lg:col-span-5 relative flex justify-center">
            <div className="relative w-full max-w-[420px] aspect-[4/5] rounded-[32px] overflow-hidden shadow-2xl border border-neon-mint/30 shadow-neon-mint group">
              <img 
                src="https://images.unsplash.com/photo-1608248597481-496100c80836?q=80&w=600" 
                alt="Cricket turf at night under floodlights"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-pitch-950 via-pitch-950/30 to-transparent"></div>
              
              <div className="absolute bottom-6 left-6 right-6 glass-card p-5 rounded-2xl border border-neon-mint/30 shadow-2xl">
                <div className="flex items-center space-x-2 mb-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-neon-mint animate-ping"></div>
                  <span className="text-xs font-black text-neon-mint uppercase tracking-widest">Available Tonight</span>
                </div>
                <h3 className="text-lg font-bold text-white">Lords Arena Cricket Ground</h3>
                <p className="text-xs text-slate-300 mt-1">Gachibowli, Hyderabad • Pro Turf Grass</p>
                <div className="mt-3 pt-2 border-t border-white/10 flex justify-between items-center text-xs">
                  <span className="text-neon-volt font-black">₹1,200 / hr</span>
                  <span className="px-2 py-0.5 bg-neon-mint/20 text-neon-mint font-bold rounded-lg">Floodlights Active</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Features Section */}
      <div className="bg-pitch-900/90 border-t border-b border-neon-mint/15 py-20 sm:py-28 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
            <h2 className="text-xs font-black uppercase tracking-widest text-neon-volt">The Turf Experience</h2>
            <h3 className="text-3xl sm:text-4xl font-black text-white">Built for Passionate Sports Teams</h3>
            <p className="text-slate-300 text-sm sm:text-base">
              State-of-the-art turf management with instant slot confirmation, zero double booking, and full amenities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="glass-card glass-card-hover p-8 rounded-3xl space-y-4">
              <div className="p-3 w-12 h-12 bg-neon-mint/15 border border-neon-mint/30 rounded-2xl flex items-center justify-center">
                <Flame className="h-6 w-6 text-neon-mint" />
              </div>
              <h4 className="text-xl font-bold text-white">Verified Turf Surfaces</h4>
              <p className="text-sm text-slate-300 leading-relaxed">
                Choose between international artificial turf, matting, or natural clay. Premium shock absorption & pitch bounce.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="glass-card glass-card-hover p-8 rounded-3xl space-y-4">
              <div className="p-3 w-12 h-12 bg-neon-volt/15 border border-neon-volt/30 rounded-2xl flex items-center justify-center">
                <Zap className="h-6 w-6 text-neon-volt" />
              </div>
              <h4 className="text-xl font-bold text-white">Instant Slot Lock</h4>
              <p className="text-sm text-slate-300 leading-relaxed">
                Browse hourly availability in real time. Pick your slot, confirm instantly, and hit the ground playing.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="glass-card glass-card-hover p-8 rounded-3xl space-y-4">
              <div className="p-3 w-12 h-12 bg-neon-cyan/15 border border-neon-cyan/30 rounded-2xl flex items-center justify-center">
                <ShieldCheck className="h-6 w-6 text-neon-cyan" />
              </div>
              <h4 className="text-xl font-bold text-white">Pro Arena Amenities</h4>
              <p className="text-sm text-slate-300 leading-relaxed">
                HD LED floodlights, locker rooms, dugout seating galleries, electronic scoreboards, and private parking.
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Call to Action Portals */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Portal 1 */}
          <div className="glass-card p-8 sm:p-12 rounded-[32px] flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute top-0 right-0 glow-spot-mint opacity-20"></div>
            <div className="space-y-4">
              <span className="text-xs font-black uppercase tracking-widest text-neon-mint">For Players & Teams</span>
              <h3 className="text-3xl font-black text-white">Find An Arena Near You</h3>
              <p className="text-sm text-slate-300 leading-relaxed max-w-md">
                Filter by location, price, rating, and turf size. Save your favorite turfs and view your match schedule.
              </p>
            </div>
            <Link 
              to="/listings" 
              className="mt-8 inline-flex items-center space-x-2 text-neon-mint font-black group-hover:text-neon-volt transition-colors"
            >
              <span>Explore Turf List</span>
              <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1.5 transition-transform stroke-[2.5]" />
            </Link>
          </div>

          {/* Portal 2 */}
          <div className="glass-card p-8 sm:p-12 rounded-[32px] flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute top-0 right-0 glow-spot-volt opacity-20"></div>
            <div className="space-y-4">
              <span className="text-xs font-black uppercase tracking-widest text-neon-volt">For Turf Owners</span>
              <h3 className="text-3xl font-black text-white">Register & Manage Arenas</h3>
              <p className="text-sm text-slate-300 leading-relaxed max-w-md">
                Power your sports venue with our smart slot scheduler. Manage bookings, set custom hourly pricing, and track revenue.
              </p>
            </div>
            <Link 
              to="/register?role=owner" 
              className="mt-8 inline-flex items-center space-x-2 text-neon-volt font-black group-hover:text-neon-mint transition-colors"
            >
              <span>Register Turf Business</span>
              <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1.5 transition-transform stroke-[2.5]" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
