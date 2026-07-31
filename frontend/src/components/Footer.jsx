import React from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Mail, Phone, MapPin, Facebook, Instagram, Twitter } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-pitch-950 border-t border-neon-mint/15 relative z-10 overflow-hidden">
      {/* Background glow */}
      <div className="absolute bottom-0 right-0 glow-spot-mint opacity-25"></div>
      <div className="absolute top-0 left-1/4 glow-spot-volt opacity-15"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand Col */}
          <div className="space-y-4 md:col-span-1">
            <Link to="/" className="flex items-center space-x-3">
              <div className="p-2.5 bg-gradient-to-br from-neon-volt via-neon-mint to-primary-600 rounded-2xl shadow-neon-mint">
                <Trophy className="h-5 w-5 text-pitch-950 stroke-[2.5]" />
              </div>
              <span className="text-xl font-black tracking-tight text-white">
                Cric<span className="text-gradient-volt">Turf</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              Book high-performance professional cricket turfs. Play under HD floodlights with authentic pitch bounce.
            </p>
            <div className="flex space-x-3 pt-1">
              <a href="#" className="p-2 bg-pitch-900 border border-neon-mint/20 text-slate-400 hover:text-neon-mint hover:border-neon-mint/40 rounded-xl transition-all duration-200">
                <Facebook className="h-4 w-4" />
              </a>
              <a href="#" className="p-2 bg-pitch-900 border border-neon-mint/20 text-slate-400 hover:text-neon-mint hover:border-neon-mint/40 rounded-xl transition-all duration-200">
                <Instagram className="h-4 w-4" />
              </a>
              <a href="#" className="p-2 bg-pitch-900 border border-neon-mint/20 text-slate-400 hover:text-neon-mint hover:border-neon-mint/40 rounded-xl transition-all duration-200">
                <Twitter className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-extrabold text-neon-mint uppercase tracking-widest mb-4">Quick Links</h3>
            <ul className="space-y-2.5">
              <li>
                <Link to="/" className="text-sm text-slate-400 hover:text-white transition-colors duration-200">Home</Link>
              </li>
              <li>
                <Link to="/listings" className="text-sm text-slate-400 hover:text-white transition-colors duration-200">Turf Listing</Link>
              </li>
              <li>
                <Link to="/about" className="text-sm text-slate-400 hover:text-white transition-colors duration-200">About Us</Link>
              </li>
              <li>
                <Link to="/contact" className="text-sm text-slate-400 hover:text-white transition-colors duration-200">Contact</Link>
              </li>
            </ul>
          </div>

          {/* Portals */}
          <div>
            <h3 className="text-xs font-extrabold text-neon-mint uppercase tracking-widest mb-4">Portals</h3>
            <ul className="space-y-2.5">
              <li>
                <Link to="/login" className="text-sm text-slate-400 hover:text-white transition-colors duration-200">Customer Login</Link>
              </li>
              <li>
                <Link to="/register?role=owner" className="text-sm text-slate-400 hover:text-white transition-colors duration-200">Register Turf Owner</Link>
              </li>
              <li>
                <Link to="/login" className="text-sm text-slate-400 hover:text-white transition-colors duration-200">Owner Dashboard</Link>
              </li>
              <li>
                <Link to="/login" className="text-sm text-slate-400 hover:text-white transition-colors duration-200">Admin Control Panel</Link>
              </li>
            </ul>
          </div>

          {/* Contact Col */}
          <div>
            <h3 className="text-xs font-extrabold text-neon-mint uppercase tracking-widest mb-4">Contact Info</h3>
            <ul className="space-y-3">
              <li className="flex items-start space-x-3 text-sm text-slate-400">
                <MapPin className="h-5 w-5 text-neon-mint shrink-0" />
                <span>123 Stadium Drive, Arena Sports District, Hyderabad</span>
              </li>
              <li className="flex items-center space-x-3 text-sm text-slate-400">
                <Phone className="h-4 w-4 text-neon-mint shrink-0" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-center space-x-3 text-sm text-slate-400">
                <Mail className="h-4 w-4 text-neon-mint shrink-0" />
                <span>support@cricturf.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 space-y-4 sm:space-y-0">
          <p>© {new Date().getFullYear()} CricTurf Arena Platform. All rights reserved.</p>
          <div className="flex space-x-6">
            <a href="#" className="hover:text-neon-mint transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-neon-mint transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-neon-mint transition-colors">Cookie Settings</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
