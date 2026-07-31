import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Search, MapPin, DollarSign, Star, SlidersHorizontal, Award, Layers } from 'lucide-react';
import { toast } from 'react-toastify';

const TurfListing = () => {
  const [turfs, setTurfs] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters state
  const [location, setLocation] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [pitchType, setPitchType] = useState('');
  const [facility, setFacility] = useState('');

  const fetchTurfs = async () => {
    setLoading(true);
    try {
      let url = '/turfs';
      // If filters are active, use search endpoint
      if (location || maxPrice || pitchType || facility) {
        url = `/turfs/search?location=${location}&maxPrice=${maxPrice}&pitchType=${pitchType}&facility=${facility}`;
      }
      const res = await api.get(url);
      setTurfs(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load turfs. Displaying available arenas.');
      // Fallback mock data in case backend is offline
      setTurfs([
        {
          id: 1,
          name: 'Lords Arena Cricket Turf',
          address: 'Gachibowli Stadium Road',
          city: 'Hyderabad',
          state: 'Telangana',
          pricePerHour: 1500,
          groundSize: 12000,
          pitchType: 'Artificial Grass',
          facilities: ['Flood Lights', 'Parking', 'Washroom', 'Drinking Water'],
          images: ['https://images.unsplash.com/photo-1608248597481-496100c80836?q=80&w=600'],
          averageRating: 4.8
        },
        {
          id: 2,
          name: 'Eden Gardens Indoor Turf',
          address: 'Salt Lake Sector 5',
          city: 'Kolkata',
          state: 'West Bengal',
          pricePerHour: 1200,
          groundSize: 10000,
          pitchType: 'Mat',
          facilities: ['Flood Lights', 'Drinking Water', 'Seating Area', 'Changing Room'],
          images: ['https://images.unsplash.com/photo-1594470117754-ece3a6e95a18?q=80&w=600'],
          averageRating: 4.5
        },
        {
          id: 3,
          name: 'Wankhede Turf Hub',
          address: 'Marine Drive Near Station',
          city: 'Mumbai',
          state: 'Maharashtra',
          pricePerHour: 1800,
          groundSize: 14000,
          pitchType: 'Clay',
          facilities: ['Flood Lights', 'Parking', 'Washroom', 'Drinking Water', 'Changing Room', 'Seating Area'],
          images: ['https://images.unsplash.com/photo-1531415074968-036ba1b575da?q=80&w=600'],
          averageRating: 4.9
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTurfs();
  }, [location, maxPrice, pitchType, facility]);

  const handleClearFilters = () => {
    setLocation('');
    setMaxPrice('');
    setPitchType('');
    setFacility('');
  };

  return (
    <div className="relative overflow-hidden min-h-screen py-10 sm:py-16 bg-pitch-950 text-slate-100">
      <div className="absolute top-20 left-10 glow-spot-mint opacity-20"></div>
      <div className="absolute bottom-20 right-10 glow-spot-volt opacity-20"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-left space-y-3 mb-10">
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">Find Cricket Turfs</h1>
          <p className="text-slate-300 text-sm sm:text-base">Browse, filter, and lock your slot at top-rated cricket arenas in your city.</p>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left - Filter Sidebar */}
          <div className="lg:col-span-3 space-y-6 text-left">
            <div className="glass-card p-6 rounded-3xl border border-neon-mint/20 space-y-6 sticky top-24 shadow-2xl">
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div className="flex items-center space-x-2 text-white font-bold">
                  <SlidersHorizontal className="h-4 w-4 text-neon-mint" />
                  <span className="text-sm font-black">Filter Arenas</span>
                </div>
                <button 
                  onClick={handleClearFilters}
                  className="text-xs font-bold text-neon-mint hover:text-neon-volt transition-colors"
                >
                  Clear All
                </button>
              </div>

              {/* Location Input */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-300">City / Area</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="e.g. Hyderabad"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="form-input w-full pl-9 py-2 text-sm"
                  />
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-neon-mint" />
                </div>
              </div>

              {/* Max Price Input */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-300">Max Price (per hour)</label>
                <div className="relative">
                  <input
                    type="number"
                    placeholder="e.g. 1500"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="form-input w-full pl-9 py-2 text-sm"
                  />
                  <DollarSign className="absolute left-3 top-3 h-4 w-4 text-neon-mint" />
                </div>
              </div>

              {/* Pitch Type Dropdown */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-300">Pitch Type</label>
                <select
                  value={pitchType}
                  onChange={(e) => setPitchType(e.target.value)}
                  className="form-input w-full py-2 text-sm"
                >
                  <option value="">All Pitches</option>
                  <option value="Artificial Grass">Artificial Grass</option>
                  <option value="Mat">Matting</option>
                  <option value="Clay">Clay / Dirt</option>
                </select>
              </div>

              {/* Facilities Select */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-300">Essential Facility</label>
                <select
                  value={facility}
                  onChange={(e) => setFacility(e.target.value)}
                  className="form-input w-full py-2 text-sm"
                >
                  <option value="">Any Facility</option>
                  <option value="Flood Lights">Flood Lights</option>
                  <option value="Parking">Car Parking</option>
                  <option value="Changing Room">Changing Room</option>
                  <option value="Washroom">Restrooms</option>
                  <option value="Drinking Water">Drinking Water</option>
                  <option value="Seating Area">Seating Area</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right - Listings Grid */}
          <div className="lg:col-span-9">
            {loading ? (
              <div className="h-64 flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-pitch-800 border-t-neon-mint rounded-full animate-spin"></div>
              </div>
            ) : turfs.length === 0 ? (
              <div className="glass-card p-12 rounded-3xl border border-neon-mint/20 text-center space-y-4">
                <Search className="h-12 w-12 text-slate-500 mx-auto" />
                <h3 className="text-xl font-bold text-white">No Arenas Found</h3>
                <p className="text-sm text-slate-400 max-w-sm mx-auto">
                  We couldn't find turfs matching your filters. Try clearing some options.
                </p>
                <button 
                  onClick={handleClearFilters}
                  className="btn-glass px-6 py-2 text-sm"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {turfs.map((turf) => (
                  <div 
                    key={turf.id} 
                    className="glass-card glass-card-hover rounded-[24px] overflow-hidden flex flex-col justify-between group shadow-xl"
                  >
                    {/* Image Header */}
                    <div className="h-48 relative overflow-hidden bg-pitch-900">
                      <img 
                        src={turf.images && turf.images.length > 0 ? turf.images[0] : 'https://images.unsplash.com/photo-1608248597481-496100c80836?q=80&w=600'} 
                        alt={turf.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {/* Price Tag Overlay */}
                      <div className="absolute top-4 right-4 bg-pitch-950/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-neon-mint/30 flex items-center space-x-1">
                        <span className="text-sm font-black text-neon-volt">₹{turf.pricePerHour}</span>
                        <span className="text-[10px] text-slate-400">/hr</span>
                      </div>
                      
                      {/* Rating Overlay */}
                      <div className="absolute bottom-4 left-4 bg-pitch-950/85 backdrop-blur-md px-2.5 py-1 rounded-xl border border-neon-mint/30 flex items-center space-x-1">
                        <Star className="h-3.5 w-3.5 fill-neon-amber text-neon-amber" />
                        <span className="text-xs font-bold text-white">{turf.averageRating ? turf.averageRating.toFixed(1) : '4.8'}</span>
                      </div>
                    </div>

                    {/* Body */}
                    <div className="p-6 space-y-4 text-left flex-1 flex flex-col justify-between">
                      <div className="space-y-1.5">
                        <h3 className="text-lg font-black text-white group-hover:text-neon-mint transition-colors">{turf.name}</h3>
                        <div className="flex items-center space-x-1.5 text-slate-400 text-xs">
                          <MapPin className="h-3.5 w-3.5 text-neon-mint shrink-0" />
                          <span className="truncate">{turf.address}, {turf.city}</span>
                        </div>
                      </div>

                      {/* Technical Specs */}
                      <div className="grid grid-cols-2 gap-2 text-xs py-2.5 border-t border-b border-white/10">
                        <div className="flex items-center space-x-1.5 text-slate-300">
                          <Layers className="h-3.5 w-3.5 text-neon-mint" />
                          <span>Size: {turf.groundSize} sq.yd</span>
                        </div>
                        <div className="flex items-center space-x-1.5 text-slate-300">
                          <Award className="h-3.5 w-3.5 text-neon-mint" />
                          <span>Pitch: {turf.pitchType}</span>
                        </div>
                      </div>

                      {/* Facilities tags */}
                      <div className="flex flex-wrap gap-1.5">
                        {turf.facilities && turf.facilities.slice(0, 3).map((f, idx) => (
                          <span 
                            key={idx} 
                            className="text-[10px] font-semibold px-2 py-0.5 bg-pitch-850 text-neon-mint/90 rounded-md border border-neon-mint/20"
                          >
                            {f}
                          </span>
                        ))}
                        {turf.facilities && turf.facilities.length > 3 && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 bg-pitch-850 text-slate-400 rounded-md border border-white/10">
                            +{turf.facilities.length - 3} more
                          </span>
                        )}
                      </div>

                      {/* Action */}
                      <Link 
                        to={`/turfs/${turf.id}`}
                        className="btn-glass flex items-center justify-center space-x-2 w-full h-11 text-sm font-bold"
                      >
                        <span>View Arena Details</span>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default TurfListing;
