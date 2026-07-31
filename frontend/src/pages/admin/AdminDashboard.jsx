import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import { 
  TrendingUp, Users, ShieldAlert, Layers, CalendarCheck, ShieldCheck, 
  Trash2, ToggleLeft, ToggleRight, Info, AlertTriangle 
} from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('analytics');

  // Backend States
  const [stats, setStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [ownersList, setOwnersList] = useState([]);
  const [turfsList, setTurfsList] = useState([]);
  const [bookingsList, setBookingsList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Sync active tab content
  const loadAdminData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'analytics') {
        const res = await api.get('/admin/dashboard');
        setStats(res.data);
      } else if (activeTab === 'users') {
        const res = await api.get('/admin/users');
        setUsersList(res.data);
      } else if (activeTab === 'owners') {
        const res = await api.get('/admin/owners');
        setOwnersList(res.data);
      } else if (activeTab === 'turfs') {
        const res = await api.get('/admin/turfs');
        setTurfsList(res.data);
      } else if (activeTab === 'bookings') {
        const res = await api.get('/admin/bookings');
        setBookingsList(res.data);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to sync administrative listings. Displaying fallbacks.');
      // Mock stats fallback
      if (activeTab === 'analytics') {
        setStats({
          totalBookings: 32,
          totalRevenue: 48000.0,
          totalUsers: 14,
          totalOwners: 5,
          totalTurfs: 6,
          mostBookedTurf: 'Lords Arena Cricket Turf',
          monthlyRevenue: [
            { month: 'May', revenue: 12000 },
            { month: 'June', revenue: 16000 },
            { month: 'July', revenue: 20000 }
          ]
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, [activeTab]);

  // --- User / Owner Status Toggles ---
  const handleToggleUserStatus = async (userId, currentStatus) => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'DEACTIVE' : 'ACTIVE';
    try {
      await api.put(`/admin/users/${userId}/status?status=${nextStatus}`);
      toast.success(`User status updated to ${nextStatus}.`);
      loadAdminData();
    } catch (err) {
      toast.error('Failed to update user status.');
    }
  };

  const handleApproveOwner = async (ownerId) => {
    try {
      await api.put(`/admin/owners/${ownerId}/approve`);
      toast.success('Turf Owner approved successfully! Status set to ACTIVE.');
      loadAdminData();
    } catch (err) {
      toast.error('Failed to approve owner.');
    }
  };

  // --- Turf Moderation ---
  const handleDeleteTurf = async (turfId) => {
    if (!window.confirm('Delete this turf permanently from the platform? This will clear all slots/bookings.')) return;
    try {
      await api.delete(`/admin/turfs/${turfId}`);
      toast.success('Turf deleted by administrator.');
      loadAdminData();
    } catch (err) {
      toast.error('Failed to delete turf.');
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'ACTIVE': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'PENDING': return 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20';
      case 'DEACTIVE': return 'bg-red-500/10 text-red-400 border border-red-500/20';
      default: return 'bg-slate-800 text-slate-400';
    }
  };

  const getBookingStatusBadge = (status) => {
    switch (status) {
      case 'CONFIRMED': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'PENDING': return 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20';
      case 'CANCELLED': return 'bg-red-500/10 text-red-400 border border-red-500/20';
      case 'COMPLETED': return 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20';
      default: return 'bg-slate-800 text-slate-400';
    }
  };

  const formatTime = (timeString) => timeString ? timeString.substring(0, 5) : '';

  return (
    <div className="relative min-h-screen py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
      <div className="absolute top-20 right-10 glow-spot-emerald opacity-10"></div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Sidebar Nav */}
        <div className="lg:col-span-3">
          <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-6">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-primary-500/10 text-primary-400 border border-primary-500/20 rounded-full">
                Global Administrator
              </span>
              <h2 className="text-xl font-bold text-white mt-3">{user?.name}</h2>
              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>

            <div className="flex flex-col space-y-2 border-t border-white/5 pt-4">
              <button
                onClick={() => setActiveTab('analytics')}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === 'analytics' ? 'bg-primary-500/10 text-primary-400' : 'text-slate-400 hover:text-white'
                }`}
              >
                <TrendingUp className="h-4 w-4" />
                <span>Analytics Overview</span>
              </button>
              <button
                onClick={() => setActiveTab('users')}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === 'users' ? 'bg-primary-500/10 text-primary-400' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Users className="h-4 w-4" />
                <span>Manage Customers</span>
              </button>
              <button
                onClick={() => setActiveTab('owners')}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === 'owners' ? 'bg-primary-500/10 text-primary-400' : 'text-slate-400 hover:text-white'
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Owner Approvals</span>
              </button>
              <button
                onClick={() => setActiveTab('turfs')}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === 'turfs' ? 'bg-primary-500/10 text-primary-400' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Layers className="h-4 w-4" />
                <span>Turf Moderation</span>
              </button>
              <button
                onClick={() => setActiveTab('bookings')}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === 'bookings' ? 'bg-primary-500/10 text-primary-400' : 'text-slate-400 hover:text-white'
                }`}
              >
                <CalendarCheck className="h-4 w-4" />
                <span>System Bookings</span>
              </button>
            </div>
          </div>
        </div>

        {/* Display Panels */}
        <div className="lg:col-span-9">
          
          {/* Analytics panel */}
          {activeTab === 'analytics' && stats && (
            <div className="space-y-8">
              {/* Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                <div className="glass-card p-5 rounded-2xl border border-white/5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Revenue</p>
                  <p className="text-xl font-extrabold text-white mt-1">₹{stats.totalRevenue}</p>
                </div>
                <div className="glass-card p-5 rounded-2xl border border-white/5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Bookings</p>
                  <p className="text-xl font-extrabold text-white mt-1">{stats.totalBookings}</p>
                </div>
                <div className="glass-card p-5 rounded-2xl border border-white/5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Players</p>
                  <p className="text-xl font-extrabold text-primary-400 mt-1">{stats.totalUsers}</p>
                </div>
                <div className="glass-card p-5 rounded-2xl border border-white/5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Owners</p>
                  <p className="text-xl font-extrabold text-white mt-1">{stats.totalOwners}</p>
                </div>
                <div className="glass-card p-5 rounded-2xl border border-white/5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Turfs</p>
                  <p className="text-xl font-extrabold text-cyan-400 mt-1">{stats.totalTurfs}</p>
                </div>
              </div>

              {/* Chart */}
              <div className="glass-card p-8 rounded-[32px] border border-white/5 space-y-4">
                <h3 className="text-lg font-bold text-white">Monthly Platform Revenues</h3>
                <div className="space-y-3 pt-4">
                  {stats.monthlyRevenue && stats.monthlyRevenue.map((trend, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs text-slate-400">
                        <span>{trend.month}</span>
                        <span className="font-bold text-white">₹{trend.revenue}</span>
                      </div>
                      <div className="w-full bg-slate-900 rounded-full h-2">
                        <div 
                          className="bg-primary-500 h-2 rounded-full transition-all duration-500" 
                          style={{ width: `${Math.min(100, (trend.revenue / stats.totalRevenue) * 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Customer Management panel */}
          {activeTab === 'users' && (
            <div className="glass-card p-8 rounded-[32px] border border-white/5 space-y-6">
              <h2 className="text-xl font-bold text-white">Customer Accounts</h2>
              
              {loading ? (
                <div className="py-12 flex justify-center"><div className="w-8 h-8 border-2 border-slate-800 border-t-primary-500 rounded-full animate-spin"></div></div>
              ) : usersList.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-12">No players registered on the platform yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="border-b border-white/5 text-slate-400 text-xs">
                        <th className="py-3 px-4">Name</th>
                        <th className="py-3 px-4">Email</th>
                        <th className="py-3 px-4">Phone</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usersList.map((usr) => (
                        <tr key={usr.id} className="border-b border-white/5 hover:bg-slate-900/20">
                          <td className="py-3 px-4 text-white font-bold">{usr.name}</td>
                          <td className="py-3 px-4 text-slate-350">{usr.email}</td>
                          <td className="py-3 px-4 text-slate-400">{usr.phone}</td>
                          <td className="py-3 px-4">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getStatusBadgeClass(usr.status)}`}>
                              {usr.status}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <button
                              onClick={() => handleToggleUserStatus(usr.id, usr.status)}
                              className="text-primary-400 hover:text-primary-300 font-semibold text-xs"
                            >
                              Toggle Access
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Owner Approvals panel */}
          {activeTab === 'owners' && (
            <div className="glass-card p-8 rounded-[32px] border border-white/5 space-y-6">
              <h2 className="text-xl font-bold text-white">Owner Accounts</h2>
              
              {loading ? (
                <div className="py-12 flex justify-center"><div className="w-8 h-8 border-2 border-slate-800 border-t-primary-500 rounded-full animate-spin"></div></div>
              ) : ownersList.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-12">No turf owners registered on the platform yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="border-b border-white/5 text-slate-400 text-xs">
                        <th className="py-3 px-4">Name</th>
                        <th className="py-3 px-4">Email</th>
                        <th className="py-3 px-4">Phone</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ownersList.map((owner) => (
                        <tr key={owner.id} className="border-b border-white/5 hover:bg-slate-900/20">
                          <td className="py-3 px-4 text-white font-bold">{owner.name}</td>
                          <td className="py-3 px-4 text-slate-350">{owner.email}</td>
                          <td className="py-3 px-4 text-slate-400">{owner.phone}</td>
                          <td className="py-3 px-4">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getStatusBadgeClass(owner.status)}`}>
                              {owner.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 space-x-3">
                            {owner.status === 'PENDING' && (
                              <button
                                onClick={() => handleApproveOwner(owner.id)}
                                className="text-emerald-400 hover:text-emerald-350 font-bold text-xs"
                              >
                                Approve Account
                              </button>
                            )}
                            <button
                              onClick={() => handleToggleUserStatus(owner.id, owner.status)}
                              className="text-primary-400 hover:text-primary-300 font-semibold text-xs"
                            >
                              Toggle Access
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Turf Moderation panel */}
          {activeTab === 'turfs' && (
            <div className="glass-card p-8 rounded-[32px] border border-white/5 space-y-6">
              <h2 className="text-xl font-bold text-white">Turfs Listed On Platform</h2>
              
              {loading ? (
                <div className="py-12 flex justify-center"><div className="w-8 h-8 border-2 border-slate-800 border-t-primary-500 rounded-full animate-spin"></div></div>
              ) : turfsList.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-12">No turfs are active in the system.</p>
              ) : (
                <div className="space-y-4">
                  {turfsList.map((turf) => (
                    <div key={turf.id} className="p-5 bg-slate-900/60 border border-white/5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-bold text-white text-base">{turf.name}</h3>
                          <span className="text-[10px] bg-slate-800 text-slate-400 border border-white/5 px-2 py-0.5 rounded-full">ID: {turf.id}</span>
                        </div>
                        <p className="text-xs text-slate-400 flex items-center space-x-1">
                          <span>{turf.address}, {turf.city} • Owned by: <strong>{turf.ownerName || 'Turf Owner'}</strong></span>
                        </p>
                      </div>

                      <button
                        onClick={() => handleDeleteTurf(turf.id)}
                        className="flex items-center space-x-1 px-4 py-2 bg-red-950/20 border border-red-900/30 text-red-400 font-semibold text-xs rounded-xl hover:bg-red-950/40"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span>Delete Grounds</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Bookings panel */}
          {activeTab === 'bookings' && (
            <div className="glass-card p-8 rounded-[32px] border border-white/5 space-y-6">
              <h2 className="text-xl font-bold text-white">System Bookings List</h2>

              {loading ? (
                <div className="py-12 flex justify-center"><div className="w-8 h-8 border-2 border-slate-800 border-t-primary-500 rounded-full animate-spin"></div></div>
              ) : bookingsList.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-12">No bookings processed through the platform yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="border-b border-white/5 text-slate-400 text-xs">
                        <th className="py-3 px-4">Turf</th>
                        <th className="py-3 px-4">Player</th>
                        <th className="py-3 px-4">Slot Time</th>
                        <th className="py-3 px-4">Price</th>
                        <th className="py-3 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookingsList.map((bk) => (
                        <tr key={bk.id} className="border-b border-white/5 hover:bg-slate-900/20">
                          <td className="py-3 px-4 text-white font-bold">{bk.turfName}</td>
                          <td className="py-3 px-4">
                            <p className="text-white text-xs font-semibold">{bk.customerName}</p>
                            <p className="text-[10px] text-slate-500">{bk.customerPhone}</p>
                          </td>
                          <td className="py-3 px-4 text-slate-350">
                            {bk.bookingDate} | {formatTime(bk.startTime)} - {formatTime(bk.endTime)}
                          </td>
                          <td className="py-3 px-4 text-primary-400 font-bold">₹{bk.amount}</td>
                          <td className="py-3 px-4">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getBookingStatusBadge(bk.bookingStatus)}`}>
                              {bk.bookingStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
