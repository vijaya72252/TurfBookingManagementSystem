import React from 'react';
import { Trophy, Users, Shield, Zap } from 'lucide-react';

const About = () => {
  return (
    <div className="relative overflow-hidden min-h-screen py-16 sm:py-24">
      <div className="absolute top-20 left-10 glow-spot-emerald opacity-20"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <h1 className="text-xs font-bold uppercase tracking-widest text-primary-400">About Us</h1>
          <h2 className="text-4xl font-extrabold text-white">Elevating the Local Sports Culture</h2>
          <p className="text-slate-400 text-lg leading-relaxed">
            CricTurf was built with a single mission: to make cricket playing spaces easily accessible to communities, players, and amateur clubs.
          </p>
        </div>

        {/* Section 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-24">
          <div className="space-y-6 text-left">
            <h3 className="text-2xl sm:text-3xl font-bold text-white">Our Story</h3>
            <p className="text-slate-400 leading-relaxed">
              Finding an open space to play cricket has always been a struggle in modern cities. As concrete structures expanded, cricket enthusiasts were forced to book distant fields or settle for small street alleys.
            </p>
            <p className="text-slate-400 leading-relaxed">
              We realized that while many modern commercial turf facilities existed, booking them was complicated. It involved calling owner numbers, negotiating timings, and handling cash. 
            </p>
            <p className="text-slate-400 leading-relaxed">
              CricTurf bridges this gap. We provide a single dashboard where players can search, filter, and lock down slots instantly, while giving turf owners an enterprise tool to run their business smoothly.
            </p>
          </div>
          <div className="flex justify-center">
            <div className="relative w-full max-w-[480px] aspect-video rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
              <img 
                src="https://images.unsplash.com/photo-1531415074968-036ba1b575da?q=80&w=600" 
                alt="Cricket game pitch"
                className="w-full h-full object-cover" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>
            </div>
          </div>
        </div>

        {/* Core Values */}
        <div className="text-center space-y-4 mb-12">
          <h3 className="text-2xl font-bold text-white">Our Core Values</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-3">
            <div className="p-3 w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center text-primary-400">
              <Trophy className="h-5 w-5" />
            </div>
            <h4 className="font-bold text-white">Passion</h4>
            <p className="text-xs text-slate-400 leading-relaxed">We live and breathe cricket. Every feature is built with the sport's fans and players in mind.</p>
          </div>

          <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-3">
            <div className="p-3 w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center text-primary-400">
              <Users className="h-5 w-5" />
            </div>
            <h4 className="font-bold text-white">Community</h4>
            <p className="text-xs text-slate-400 leading-relaxed">We bring players together. Organise local tournaments, match ups, and friendlies easily.</p>
          </div>

          <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-3">
            <div className="p-3 w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center text-primary-400">
              <Shield className="h-5 w-5" />
            </div>
            <h4 className="font-bold text-white">Trust & Security</h4>
            <p className="text-xs text-slate-400 leading-relaxed">Your slots and secure booking records are backed by robust backend logic.</p>
          </div>

          <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-3">
            <div className="p-3 w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center text-primary-400">
              <Zap className="h-5 w-5" />
            </div>
            <h4 className="font-bold text-white">Efficiency</h4>
            <p className="text-xs text-slate-400 leading-relaxed">Zero delays. Immediate slot confirmation and easy digital booking updates.</p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default About;
