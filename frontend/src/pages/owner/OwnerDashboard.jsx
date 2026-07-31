import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { 
  TrendingUp, Calendar, CalendarCheck, MapPin, Settings, Plus, Edit, 
  Trash2, ShieldAlert, Award, Layers, Clock, CheckCircle, XCircle, AlertCircle, RotateCcw
} from 'lucide-react';
import { apiErrorMessage, localDateString, toBackendTime } from '../../utils/date';

const OwnerDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('analytics');

  // Backend States
  const [stats, setStats] = useState(null);
  const [turfs, setTurfs] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Turf Creation/Editing Form Modal State
  const [showTurfModal, setShowTurfModal] = useState(false);
  const [editingTurf, setEditingTurf] = useState(null);
  const { register: regTurf, handleSubmit: handleTurfSubmit, reset: resetTurf, setValue: setTurfValue } = useForm();

  // Slot Management State
  const [selectedTurfId, setSelectedTurfId] = useState('');
  const [slotDate, setSlotDate] = useState(localDateString());
  const [slotsList, setSlotsList] = useState([]);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const { register: regBulk, handleSubmit: handleBulkSubmit, reset: resetBulk } = useForm();

  const loadOwnerTurfs = async () => {
    const res = await api.get('/owner/turfs');
    setTurfs(res.data);
    if (res.data.length > 0) {
      setSelectedTurfId((current) => current || String(res.data[0].id));
    }
  };

  // Load active tab data
  const loadTabContent = async () => {
    setLoading(true);
    try {
      if (activeTab === 'analytics') {
        const res = await api.get('/owner/dashboard');
        setStats(res.data);
      } else if (activeTab === 'turfs') {
        await loadOwnerTurfs();
      } else if (activeTab === 'slots') {
        await loadOwnerTurfs();
      } else if (activeTab === 'bookings') {
        const res = await api.get('/owner/bookings');
        setBookings(res.data);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to sync data with the backend.');
      // Mock stats as fallback
      if (activeTab === 'analytics') {
        setStats({
          totalRevenue: 28400.0,
          todaysBookings: 3,
          monthlyEarnings: 15400.0,
          occupancyPercentage: 62.5,
          mostBookedTurf: 'Lords Arena Cricket Turf',
          totalBookings: 19,
          monthlyRevenue: [
            { month: 'May', revenue: 6000 },
            { month: 'June', revenue: 7000 },
            { month: 'July', revenue: 15400 }
          ]
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTabContent();
  }, [activeTab]);

  // --- Turf Management Methods ---
  const openTurfModal = (turfToEdit = null) => {
    setEditingTurf(turfToEdit);
    if (turfToEdit) {
      setTurfValue('name', turfToEdit.name);
      setTurfValue('description', turfToEdit.description);
      setTurfValue('address', turfToEdit.address);
      setTurfValue('city', turfToEdit.city);
      setTurfValue('state', turfToEdit.state);
      setTurfValue('pricePerHour', turfToEdit.pricePerHour);
      setTurfValue('groundSize', turfToEdit.groundSize);
      setTurfValue('pitchType', turfToEdit.pitchType);
      setTurfValue('facilities', turfToEdit.facilities ? turfToEdit.facilities.join(', ') : '');
      setTurfValue('imageUrl', turfToEdit.images ? turfToEdit.images[0] : '');
    } else {
      resetTurf();
    }
    setShowTurfModal(true);
  };

  const onTurfFormSubmit = async (data) => {
    const facilitiesList = data.facilities ? data.facilities.split(',').map(f => f.trim()) : [];
    const imagesList = data.imageUrl ? [data.imageUrl.trim()] : ['https://images.unsplash.com/photo-1608248597481-496100c80836?q=80&w=600'];

    const payload = {
      name: data.name,
      description: data.description,
      address: data.address,
      city: data.city,
      state: data.state,
      pricePerHour: parseFloat(data.pricePerHour),
      groundSize: parseInt(data.groundSize),
      pitchType: data.pitchType,
      facilities: facilitiesList,
      images: imagesList
    };

    try {
      if (editingTurf) {
        await api.put(`/owner/turfs/${editingTurf.id}`, payload);
        toast.success('Turf updated successfully.');
      } else {
        await api.post('/owner/turfs', payload);
        toast.success('New turf listed successfully.');
      }
      setShowTurfModal(false);
      loadTabContent();
    } catch (err) {
      toast.error('Failed to submit turf details.');
    }
  };

  const handleDeleteTurf = async (turfId) => {
    if (!window.confirm('Are you sure you want to delete this turf and all associated slots? This action is irreversible.')) return;
    try {
      await api.delete(`/owner/turfs/${turfId}`);
      toast.success('Turf deleted.');
      loadTabContent();
    } catch (err) {
      toast.error('Failed to delete turf ground.');
    }
  };

  // --- Bookings Management Methods ---
  const handleApproveBooking = async (bookingId) => {
    try {
      await api.put(`/owner/bookings/${bookingId}/approve`);
      toast.success('Booking confirmed.');
      loadTabContent();
    } catch (err) {
      toast.error('Failed to approve booking.');
    }
  };

  const handleRejectBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to reject this booking? This will cancel the booking and release the slot.')) return;
    try {
      await api.put(`/owner/bookings/${bookingId}/reject`);
      toast.success('Booking rejected. Slot released.');
      loadTabContent();
    } catch (err) {
      toast.error('Failed to reject booking.');
    }
  };

  // --- Slots Management Methods ---
  const fetchOwnerSlots = async () => {
    if (!selectedTurfId) return;
    try {
      const res = await api.get(`/owner/slots?turfId=${selectedTurfId}&date=${slotDate}`);
      setSlotsList(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load slots for selected date.');
    }
  };

  useEffect(() => {
    if (activeTab === 'slots' && selectedTurfId) {
      fetchOwnerSlots();
    }
  }, [activeTab, selectedTurfId, slotDate]);

  const handleBulkSlotCreation = async (data) => {
    if (!selectedTurfId) {
      toast.warning('Please select a turf first.');
      return;
    }
    const payload = {
      turfId: parseInt(selectedTurfId, 10),
      startDate: data.startDate,
      endDate: data.endDate,
      startTime: toBackendTime(data.startTime),
      endTime: toBackendTime(data.endTime),
      slotDurationMinutes: parseInt(data.slotDurationMinutes, 10)
    };

    try {
      const res = await api.post('/owner/slots', payload);
      const count = Array.isArray(res.data) ? res.data.length : 0;
      toast.success(count > 0 ? `Created ${count} slot(s) successfully!` : 'Slots generated successfully!');
      setShowBulkModal(false);
      fetchOwnerSlots();
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Conflict detected! Ensure timings do not overlap existing slots.'));
    }
  };

  const handleMakeSlotAvailable = async (slot) => {
    try {
      await api.put(`/owner/slots/${slot.id}`, {
        id: slot.id,
        turfId: slot.turfId,
        date: slot.date,
        startTime: slot.startTime,
        endTime: slot.endTime,
        available: true,
      });
      toast.success('Slot is available for booking again.');
      fetchOwnerSlots();
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Failed to mark slot as available.'));
    }
  };

  const handleBlockDate = async () => {
    if (!selectedTurfId || !slotDate) return;
    if (!window.confirm(`Are you sure you want to block all slots on ${slotDate}?`)) return;
    try {
      await api.post(`/owner/slots/block?turfId=${selectedTurfId}&date=${slotDate}`);
      toast.success('Date blocked successfully. All slots set to unavailable.');
      fetchOwnerSlots();
    } catch (err) {
      toast.error('Failed to block slots on date.');
    }
  };

  const handleMarkHoliday = async () => {
    if (!selectedTurfId || !slotDate) return;
    if (!window.confirm(`Are you sure you want to mark ${slotDate} as a holiday? This will delete all slots on this date.`)) return;
    try {
      await api.post(`/owner/slots/holiday?turfId=${selectedTurfId}&date=${slotDate}`);
      toast.success('Holiday marked. Slots deleted.');
      fetchOwnerSlots();
    } catch (err) {
      toast.error('Failed to mark holiday.');
    }
  };

  const handleDeleteSlot = async (slotId) => {
    if (!window.confirm('Delete this hourly slot?')) return;
    try {
      await api.delete(`/owner/slots/${slotId}`);
      toast.success('Slot deleted.');
      fetchOwnerSlots();
    } catch (err) {
      toast.error('Failed to delete slot.');
    }
  };

  const getStatusBadgeClass = (status) => {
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
        
        {/* Navigation Sidebar */}
        <div className="lg:col-span-3">
          <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-6">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-primary-500/10 text-primary-400 border border-primary-500/20 rounded-full">
                Turf Owner Control Panel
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
                onClick={() => setActiveTab('turfs')}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === 'turfs' ? 'bg-primary-500/10 text-primary-400' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Layers className="h-4 w-4" />
                <span>My Turf Grounds</span>
              </button>
              <button
                onClick={() => setActiveTab('slots')}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === 'slots' ? 'bg-primary-500/10 text-primary-400' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Clock className="h-4 w-4" />
                <span>Scheduler Manager</span>
              </button>
              <button
                onClick={() => setActiveTab('bookings')}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === 'bookings' ? 'bg-primary-500/10 text-primary-400' : 'text-slate-400 hover:text-white'
                }`}
              >
                <CalendarCheck className="h-4 w-4" />
                <span>Bookings Manager</span>
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Panels */}
        <div className="lg:col-span-9">
          
          {/* Analytics View */}
          {activeTab === 'analytics' && stats && (
            <div className="space-y-8">
              {/* Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="glass-card p-6 rounded-2xl border border-white/5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Revenue</p>
                  <p className="text-2xl font-extrabold text-white mt-1">₹{stats.totalRevenue}</p>
                </div>
                <div className="glass-card p-6 rounded-2xl border border-white/5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Monthly Earnings</p>
                  <p className="text-2xl font-extrabold text-primary-400 mt-1">₹{stats.monthlyEarnings}</p>
                </div>
                <div className="glass-card p-6 rounded-2xl border border-white/5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Today's Bookings</p>
                  <p className="text-2xl font-extrabold text-white mt-1">{stats.todaysBookings}</p>
                </div>
                <div className="glass-card p-6 rounded-2xl border border-white/5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Occupancy Rate</p>
                  <p className="text-2xl font-extrabold text-cyan-400 mt-1">{stats.occupancyPercentage}%</p>
                </div>
              </div>

              {/* Charts breakdown */}
              <div className="glass-card p-8 rounded-[32px] border border-white/5 space-y-4">
                <h3 className="text-lg font-bold text-white">Monthly Revenue Trends</h3>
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

          {/* Turf List View */}
          {activeTab === 'turfs' && (
            <div className="glass-card p-8 rounded-[32px] border border-white/5 space-y-6">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <h2 className="text-xl font-bold text-white">My Turf Grounds</h2>
                <button
                  onClick={() => openTurfModal()}
                  className="flex items-center space-x-1 px-4 py-2 bg-primary-500 hover:opacity-90 text-slate-950 font-bold text-xs rounded-xl transition-all"
                >
                  <Plus className="h-4 w-4" />
                  <span>List New Turf</span>
                </button>
              </div>

              {loading ? (
                <div className="py-12 flex justify-center"><div className="w-8 h-8 border-2 border-slate-800 border-t-primary-500 rounded-full animate-spin"></div></div>
              ) : turfs.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-12">No grounds listed yet. List a new turf to start receiving slot bookings!</p>
              ) : (
                <div className="space-y-4">
                  {turfs.map((turf) => (
                    <div key={turf.id} className="p-5 bg-slate-900/60 border border-white/5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="space-y-1">
                        <h3 className="font-bold text-white text-base">{turf.name}</h3>
                        <p className="text-xs text-slate-400 flex items-center space-x-1">
                          <MapPin className="h-3.5 w-3.5 text-primary-500" />
                          <span>{turf.address}, {turf.city}</span>
                        </p>
                        <div className="flex space-x-4 pt-1 text-xs text-slate-500">
                          <span>Price: <strong className="text-primary-400">₹{turf.pricePerHour}/hr</strong></span>
                          <span>Pitch: <strong>{turf.pitchType}</strong></span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => openTurfModal(turf)}
                          className="p-2 bg-slate-850 hover:bg-slate-800 text-slate-300 rounded-xl"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteTurf(turf.id)}
                          className="p-2 bg-red-950/20 hover:bg-red-950/40 text-red-400 border border-red-900/30 rounded-xl"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Bookings View */}
          {activeTab === 'bookings' && (
            <div className="glass-card p-8 rounded-[32px] border border-white/5 space-y-6">
              <h2 className="text-xl font-bold text-white">Bookings Manager</h2>

              {loading ? (
                <div className="py-12 flex justify-center"><div className="w-8 h-8 border-2 border-slate-800 border-t-primary-500 rounded-full animate-spin"></div></div>
              ) : bookings.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-12">No bookings recorded for your grounds yet.</p>
              ) : (
                <div className="space-y-4">
                  {bookings.map((booking) => (
                    <div key={booking.id} className="p-5 bg-slate-900/60 border border-white/5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-3">
                          <h3 className="font-bold text-white text-base">{booking.turfName}</h3>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getStatusBadgeClass(booking.bookingStatus)}`}>
                            {booking.bookingStatus}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 space-y-1">
                          <p>Customer: <strong className="text-white">{booking.customerName}</strong> ({booking.customerPhone})</p>
                          <p>Timings: <strong>{booking.bookingDate} | {formatTime(booking.startTime)} - {formatTime(booking.endTime)}</strong></p>
                          <p>Amount: <strong className="text-primary-400">₹{booking.amount}</strong></p>
                        </div>
                      </div>

                      {/* Approval / Rejection buttons */}
                      {booking.bookingStatus === 'PENDING' && (
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleApproveBooking(booking.id)}
                            className="flex items-center space-x-1 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs rounded-xl"
                          >
                            <CheckCircle className="h-4 w-4" />
                            <span>Confirm</span>
                          </button>
                          <button
                            onClick={() => handleRejectBooking(booking.id)}
                            className="flex items-center space-x-1 px-4 py-2 bg-red-950/30 border border-red-900/40 text-red-400 font-bold text-xs rounded-xl"
                          >
                            <XCircle className="h-4 w-4" />
                            <span>Reject</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Scheduler / Slots View */}
          {activeTab === 'slots' && (
            <div className="glass-card p-8 rounded-[32px] border border-white/5 space-y-6">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <h2 className="text-xl font-bold text-white">Scheduler Manager</h2>
                <button
                  onClick={() => setShowBulkModal(true)}
                  className="flex items-center space-x-1 px-4 py-2 bg-primary-500 hover:opacity-95 text-slate-950 font-bold text-xs rounded-xl"
                >
                  <Plus className="h-4 w-4" />
                  <span>Bulk Slot Builder</span>
                </button>
              </div>

              {/* Turf select and Date selection row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400">Select Turf</label>
                  <select
                    value={selectedTurfId}
                    onChange={(e) => setSelectedTurfId(e.target.value)}
                    className="form-input w-full py-2 text-sm"
                  >
                    <option value="">-- Choose Turf --</option>
                    {turfs.map(t => (
                      <option key={t.id} value={String(t.id)}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400">Date</label>
                  <input
                    type="date"
                    value={slotDate}
                    onChange={(e) => setSlotDate(e.target.value)}
                    className="form-input w-full py-2 text-sm"
                  />
                </div>
                
                {/* Block Date & Holiday actions */}
                <div className="flex space-x-2">
                  <button 
                    onClick={handleBlockDate}
                    className="flex-1 py-2.5 bg-slate-900 border border-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-semibold"
                  >
                    Block Slots
                  </button>
                  <button 
                    onClick={handleMarkHoliday}
                    className="flex-1 py-2.5 bg-red-950/20 border border-red-900/35 text-red-400 hover:bg-red-950/40 rounded-xl text-xs font-semibold"
                  >
                    Holiday
                  </button>
                </div>
              </div>

              {/* Slot cards */}
              {slotsList.length === 0 ? (
                <div className="p-8 text-center bg-slate-950/40 border border-white/5 rounded-2xl space-y-2">
                  <AlertCircle className="h-8 w-8 text-slate-650 mx-auto" />
                  <p className="text-sm text-slate-400">No slots exist for selected date. Use the Bulk Slot Builder to generate hours.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {slotsList.map((slot) => (
                    <div 
                      key={slot.id} 
                      className={`p-3 border rounded-xl flex items-center justify-between text-xs font-semibold ${
                        slot.available 
                          ? 'bg-slate-900/60 border-white/5 text-slate-300' 
                          : 'bg-slate-950 border-transparent text-slate-600 line-through'
                      }`}
                    >
                      <span>{formatTime(slot.startTime)} - {formatTime(slot.endTime)}</span>
                      <div className="flex items-center space-x-1">
                        {!slot.available && (
                          <button
                            type="button"
                            onClick={() => handleMakeSlotAvailable(slot)}
                            title="Make available"
                            className="text-emerald-400 hover:text-emerald-300"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {slot.available && (
                          <button 
                            type="button"
                            onClick={() => handleDeleteSlot(slot.id)}
                            className="text-red-400 hover:text-red-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* --- Turf Modal --- */}
      {showTurfModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="glass-card max-w-xl w-full p-8 rounded-[32px] border border-white/10 shadow-2xl relative text-left">
            <h3 className="text-xl font-bold text-white mb-6">{editingTurf ? 'Edit Turf Ground' : 'List New Turf'}</h3>
            
            <form onSubmit={handleTurfSubmit(onTurfFormSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">Turf Name</label>
                  <input type="text" className="form-input w-full" {...regTurf('name', { required: true })} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">Pitch Type</label>
                  <select className="form-input w-full" {...regTurf('pitchType', { required: true })}>
                    <option value="Artificial Grass">Artificial Grass</option>
                    <option value="Mat">Matting</option>
                    <option value="Clay">Clay / Dirt</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400">Description</label>
                <textarea rows="3" className="form-input w-full resize-none" {...regTurf('description', { required: true })}></textarea>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">Price (₹/hour)</label>
                  <input type="number" className="form-input w-full" {...regTurf('pricePerHour', { required: true })} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">Ground Size (sq.yd)</label>
                  <input type="number" className="form-input w-full" {...regTurf('groundSize', { required: true })} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">City</label>
                  <input type="text" className="form-input w-full" {...regTurf('city', { required: true })} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">Address</label>
                  <input type="text" className="form-input w-full" {...regTurf('address', { required: true })} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">State</label>
                  <input type="text" className="form-input w-full" {...regTurf('state', { required: true })} />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400">Facilities (comma-separated)</label>
                <input type="text" placeholder="Flood Lights, Parking, Washroom, Drinking Water" className="form-input w-full" {...regTurf('facilities')} />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400">Image URL</label>
                <input type="text" placeholder="https://images.unsplash.com/..." className="form-input w-full" {...regTurf('imageUrl')} />
              </div>

              <div className="flex space-x-3 pt-4 border-t border-white/5">
                <button type="submit" className="flex-1 py-3 bg-primary-500 text-slate-950 font-bold rounded-xl text-sm">
                  Save Turf
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowTurfModal(false)}
                  className="flex-1 py-3 bg-slate-900 border border-slate-800 text-slate-300 font-bold rounded-xl text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- Bulk Slot Creator Modal --- */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="glass-card max-w-md w-full p-8 rounded-[32px] border border-white/10 shadow-2xl relative text-left">
            <h3 className="text-xl font-bold text-white mb-6">Bulk Slot Builder</h3>

            <form onSubmit={handleBulkSubmit(handleBulkSlotCreation)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">Start Date</label>
                  <input type="date" min={localDateString()} className="form-input w-full" {...regBulk('startDate', { required: true })} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">End Date</label>
                  <input type="date" min={localDateString()} className="form-input w-full" {...regBulk('endDate', { required: true })} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">Start Hour</label>
                  <input type="time" placeholder="06:00" className="form-input w-full" {...regBulk('startTime', { required: true })} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">End Hour</label>
                  <input type="time" placeholder="22:00" className="form-input w-full" {...regBulk('endTime', { required: true })} />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400">Slot Duration (Minutes)</label>
                <select className="form-input w-full" {...regBulk('slotDurationMinutes', { required: true })}>
                  <option value="60">60 Minutes (1 Hour)</option>
                  <option value="90">90 Minutes (1.5 Hours)</option>
                  <option value="120">120 Minutes (2 Hours)</option>
                </select>
              </div>

              <div className="flex space-x-3 pt-4 border-t border-white/5">
                <button type="submit" className="flex-1 py-3 bg-primary-500 text-slate-950 font-bold rounded-xl text-sm">
                  Generate Slots
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowBulkModal(false)}
                  className="flex-1 py-3 bg-slate-900 border border-slate-800 text-slate-300 font-bold rounded-xl text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default OwnerDashboard;
