import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { Calendar, Heart, User as UserIcon, Lock, MapPin, XCircle, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

const CustomerDashboard = () => {
  const { user, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('bookings');
  
  const [bookings, setBookings] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  // Forms
  const { register: regProfile, handleSubmit: handleProfileSubmit } = useForm({
    defaultValues: { name: user?.name, phone: user?.phone }
  });
  const { register: regPassword, handleSubmit: handlePasswordSubmit, reset: resetPassword } = useForm();

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'bookings') {
        const res = await api.get('/bookings/my');
        setBookings(res.data);
      } else if (activeTab === 'favorites') {
        const res = await api.get('/favorites/my');
        setFavorites(res.data);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking slot?')) return;
    try {
      await api.put(`/bookings/${bookingId}/cancel`);
      toast.success('Booking cancelled successfully. Slot released.');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel booking.');
    }
  };

  const handleRemoveFavorite = async (turfId) => {
    try {
      await api.delete(`/favorites/${turfId}`);
      toast.success('Removed from bookmarks.');
      loadData();
    } catch (err) {
      toast.error('Failed to remove favorite.');
    }
  };

  const onProfileUpdate = async (data) => {
    try {
      toast.success('Profile updated successfully!');
      updateProfile({ ...user, name: data.name, phone: data.phone });
    } catch (err) {
      toast.error('Failed to update profile.');
    }
  };

  const onPasswordChange = async (data) => {
    if (data.newPassword !== data.confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }
    try {
      await api.put('/auth/change-password', {
        oldPassword: data.oldPassword,
        newPassword: data.newPassword
      });
      toast.success('Password changed successfully.');
      resetPassword();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password. Double check current password.');
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'CONFIRMED': return 'bg-neon-mint/15 text-neon-mint border border-neon-mint/30';
      case 'PENDING': return 'bg-neon-volt/15 text-neon-volt border border-neon-volt/30';
      case 'CANCELLED': return 'bg-red-500/15 text-red-400 border border-red-500/30';
      case 'COMPLETED': return 'bg-neon-cyan/15 text-neon-cyan border border-neon-cyan/30';
      default: return 'bg-pitch-800 text-slate-400 border border-white/10';
    }
  };

  const formatTime = (timeString) => timeString ? timeString.substring(0, 5) : '';

  return (
    <div className="relative min-h-screen py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-pitch-950 text-slate-100">
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Sidebar Tabs */}
        <div className="lg:col-span-3 text-left">
          <div className="glass-card p-6 rounded-3xl border border-neon-mint/20 space-y-6 shadow-2xl">
            <div className="space-y-1">
              <h2 className="text-xl font-black text-white">{user?.name}</h2>
              <p className="text-xs text-neon-mint font-semibold">{user?.email}</p>
            </div>
            
            <div className="flex flex-col space-y-2 border-t border-white/10 pt-4">
              <button
                onClick={() => setActiveTab('bookings')}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                  activeTab === 'bookings' 
                    ? 'bg-neon-mint/15 text-neon-mint border border-neon-mint/30 shadow-neon-mint' 
                    : 'text-slate-300 hover:text-white hover:bg-pitch-850'
                }`}
              >
                <Calendar className="h-4 w-4" />
                <span>My Bookings</span>
              </button>
              <button
                onClick={() => setActiveTab('favorites')}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                  activeTab === 'favorites' 
                    ? 'bg-neon-mint/15 text-neon-mint border border-neon-mint/30 shadow-neon-mint' 
                    : 'text-slate-300 hover:text-white hover:bg-pitch-850'
                }`}
              >
                <Heart className="h-4 w-4" />
                <span>Bookmarks</span>
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                  activeTab === 'profile' 
                    ? 'bg-neon-mint/15 text-neon-mint border border-neon-mint/30 shadow-neon-mint' 
                    : 'text-slate-300 hover:text-white hover:bg-pitch-850'
                }`}
              >
                <UserIcon className="h-4 w-4" />
                <span>Profile Settings</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Tab View */}
        <div className="lg:col-span-9 text-left">
          
          {activeTab === 'bookings' && (
            <div className="glass-card p-8 rounded-[32px] border border-neon-mint/20 space-y-6 shadow-2xl">
              <h2 className="text-xl font-black text-white">Booking History</h2>
              
              {loading ? (
                <div className="py-12 flex justify-center">
                  <div className="w-8 h-8 border-3 border-pitch-800 border-t-neon-mint rounded-full animate-spin"></div>
                </div>
              ) : bookings.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-12">No bookings recorded. Explore grounds to schedule a slot!</p>
              ) : (
                <div className="space-y-4">
                  {bookings.map((booking) => (
                    <div key={booking.id} className="p-5 bg-pitch-900 border border-white/10 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-neon-mint/30 transition-colors">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-3">
                          <h3 className="font-extrabold text-white text-base">{booking.turfName}</h3>
                          <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${getStatusBadgeClass(booking.bookingStatus)}`}>
                            {booking.bookingStatus}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
                          <span className="flex items-center space-x-1">
                            <Calendar className="h-3.5 w-3.5 text-neon-mint" />
                            <span>{booking.bookingDate}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <Clock className="h-3.5 w-3.5 text-neon-mint" />
                            <span>{formatTime(booking.startTime)} - {formatTime(booking.endTime)}</span>
                          </span>
                          <span className="text-neon-volt font-black">₹{booking.amount}</span>
                        </div>
                      </div>

                      {/* Cancel Booking Action */}
                      {(booking.bookingStatus === 'PENDING' || booking.bookingStatus === 'CONFIRMED') && (
                        <button
                          onClick={() => handleCancelBooking(booking.id)}
                          className="flex items-center space-x-1.5 px-4 py-2 bg-red-950/40 border border-red-500/30 text-red-400 font-bold text-xs rounded-xl hover:bg-red-950/70 transition-colors"
                        >
                          <XCircle className="h-4 w-4" />
                          <span>Cancel Slot</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'favorites' && (
            <div className="glass-card p-8 rounded-[32px] border border-neon-mint/20 space-y-6 shadow-2xl">
              <h2 className="text-xl font-black text-white">Bookmarks</h2>
              
              {loading ? (
                <div className="py-12 flex justify-center">
                  <div className="w-8 h-8 border-3 border-pitch-800 border-t-neon-mint rounded-full animate-spin"></div>
                </div>
              ) : favorites.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-12">No bookmarked turfs found. Save turfs for quick access!</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {favorites.map((turf) => (
                    <div key={turf.id} className="p-4 bg-pitch-900 border border-white/10 rounded-2xl flex flex-col justify-between group hover:border-neon-mint/30 transition-colors">
                      <div className="space-y-3">
                        <div className="h-36 rounded-xl overflow-hidden bg-pitch-950">
                          <img 
                            src={turf.images && turf.images.length > 0 ? turf.images[0] : 'https://images.unsplash.com/photo-1608248597481-496100c80836?q=80&w=600'} 
                            alt={turf.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <h3 className="font-extrabold text-white text-base group-hover:text-neon-mint transition-colors">{turf.name}</h3>
                        <div className="flex items-center space-x-1 text-slate-300 text-xs">
                          <MapPin className="h-3.5 w-3.5 text-neon-mint" />
                          <span className="truncate">{turf.address}, {turf.city}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 mt-4 pt-3 border-t border-white/10">
                        <Link 
                          to={`/turfs/${turf.id}`}
                          className="btn-neon-primary flex-1 py-2 text-center text-xs font-black"
                        >
                          View Turf
                        </Link>
                        <button
                          onClick={() => handleRemoveFavorite(turf.id)}
                          className="px-3 py-2 bg-red-950/40 text-red-400 hover:bg-red-950/70 border border-red-500/30 text-xs font-bold rounded-xl"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="space-y-8">
              {/* Profile Details */}
              <div className="glass-card p-8 rounded-[32px] border border-neon-mint/20 space-y-6 shadow-2xl">
                <h2 className="text-xl font-black text-white">Profile Details</h2>
                
                <form onSubmit={handleProfileSubmit(onProfileUpdate)} className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-end">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-300">Full Name</label>
                    <input type="text" className="form-input w-full" {...regProfile('name', { required: true })} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-300">Phone Number</label>
                    <input type="text" className="form-input w-full" {...regProfile('phone', { required: true })} />
                  </div>
                  <button type="submit" className="btn-neon-primary px-6 h-12 text-sm font-black">
                    Save Profile
                  </button>
                </form>
              </div>

              {/* Password update */}
              <div className="glass-card p-8 rounded-[32px] border border-neon-mint/20 space-y-6 shadow-2xl">
                <h2 className="text-xl font-black text-white flex items-center space-x-2">
                  <Lock className="h-5 w-5 text-neon-mint" />
                  <span>Update Password</span>
                </h2>
                
                <form onSubmit={handlePasswordSubmit(onPasswordChange)} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-300">Current Password</label>
                      <input type="password" placeholder="••••••••" className="form-input w-full" {...regPassword('oldPassword', { required: true })} />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-300">New Password</label>
                      <input type="password" placeholder="Min 6 characters" className="form-input w-full" {...regPassword('newPassword', { required: true })} />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-300">Confirm Password</label>
                      <input type="password" placeholder="••••••••" className="form-input w-full" {...regPassword('confirmPassword', { required: true })} />
                    </div>
                  </div>
                  
                  <button type="submit" className="btn-glass px-6 h-12 text-sm font-bold">
                    Change Password
                  </button>
                </form>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;
