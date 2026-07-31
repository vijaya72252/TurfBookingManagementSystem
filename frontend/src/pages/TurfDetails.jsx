import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { MapPin, DollarSign, Star, Calendar as CalendarIcon, Clock, Heart, Award, Layers, ShieldCheck, MessageSquare, Plus, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { apiErrorMessage, localDateString } from '../utils/date';

const TurfDetails = () => {
  const { id } = useParams();
  const { user, isAuthenticated, isCustomer } = useAuth();
  const navigate = useNavigate();

  const [turf, setTurf] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  
  // Favorites State
  const [isFavorite, setIsFavorite] = useState(false);

  // Booking Flow State
  const [selectedDate, setSelectedDate] = useState(localDateString());
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [isBookingSubmitting, setIsBookingSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Review Form State
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isReviewSubmitting, setIsReviewSubmitting] = useState(false);

  // Helper to load turf, reviews, and favorite state
  const loadData = async () => {
    setLoading(true);
    try {
      // Turf Details
      const turfRes = await api.get(`/turfs/${id}`);
      setTurf(turfRes.data);

      // Reviews
      const reviewRes = await api.get(`/reviews/turf/${id}`);
      setReviews(reviewRes.data);

      // Check Favorites if logged in
      if (isAuthenticated && isCustomer) {
        const favsRes = await api.get('/favorites/my');
        const isFav = favsRes.data.some(f => f.id === parseInt(id));
        setIsFavorite(isFav);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load turf. Using fallback mockup.');
      // Mock turf data
      setTurf({
        id: parseInt(id),
        name: 'Lords Arena Cricket Turf',
        description: 'Experience international grade action at our premium venue. Equipped with ICC standard indoor nets, match day floodlights, high elasticity shock absorption underlays, and custom green turf pitch matting.',
        address: 'Plot 45, Gachibowli Stadium Road',
        city: 'Hyderabad',
        state: 'Telangana',
        pricePerHour: 1500,
        groundSize: 12000,
        pitchType: 'Artificial Grass',
        facilities: ['Flood Lights', 'Parking', 'Washroom', 'Drinking Water', 'Changing Room', 'Seating Area'],
        images: [
          'https://images.unsplash.com/photo-1608248597481-496100c80836?q=80&w=600',
          'https://images.unsplash.com/photo-1594470117754-ece3a6e95a18?q=80&w=600'
        ],
        averageRating: 4.8
      });

      // Mock reviews
      setReviews([
        { id: 1, customerName: 'Amit Verma', rating: 5, comment: 'Incredible bounce! The floodlights are extremely bright and there are no dark patches.', createdAt: new Date().toISOString() },
        { id: 2, customerName: 'Sanjay Dutt', rating: 4, comment: 'Very clean facility. Restrooms and parking are well maintained. Highly recommend!', createdAt: new Date().toISOString() }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch slots on date change
  const fetchSlots = async () => {
    if (!id) return;
    setSlotsLoading(true);
    try {
      const res = await api.get(`/turfs/${id}/slots?date=${selectedDate}`);
      setSlots(res.data || []);
    } catch (err) {
      console.error(err);
      setSlots([]);
      toast.error(apiErrorMessage(err, 'Could not load slots for this date.'));
    } finally {
      setSlotsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id, isAuthenticated]);

  useEffect(() => {
    fetchSlots();
    setSelectedSlot(null); // Reset selected slot on date change
  }, [selectedDate, id]);

  const toggleFavorite = async () => {
    if (!isAuthenticated) {
      toast.warning('Please login to mark favorites.');
      navigate('/login');
      return;
    }
    try {
      if (isFavorite) {
        await api.delete(`/favorites/${id}`);
        setIsFavorite(false);
        toast.info('Removed from favorites.');
      } else {
        await api.post(`/favorites/${id}`);
        setIsFavorite(true);
        toast.success('Added to favorites!');
      }
    } catch (err) {
      toast.error('Failed to toggle favorite state.');
    }
  };

  const handleBooking = async () => {
    if (!isAuthenticated) {
      toast.warning('Please login to book a slot.');
      navigate('/login');
      return;
    }
    if (!selectedSlot) return;
    
    setIsBookingSubmitting(true);
    try {
      await api.post('/bookings', {
        turfId: parseInt(id),
        slotId: selectedSlot.id,
        amount: turf.pricePerHour,
        transactionId: 'TXN-' + Math.random().toString(36).substr(2, 9).toUpperCase()
      });
      setBookingSuccess(true);
      toast.success('Booking requested successfully!');
      fetchSlots();
      setSelectedSlot(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to complete booking. Duplicate check failed.');
    } finally {
      setIsBookingSubmitting(false);
    }
  };

  const handleAddReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.warning('Please login to write reviews.');
      navigate('/login');
      return;
    }
    setIsReviewSubmitting(true);
    try {
      await api.post('/reviews', {
        turfId: parseInt(id),
        rating: rating,
        comment: comment
      });
      toast.success('Review added successfully!');
      setComment('');
      loadData(); // reload reviews
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add review. Review rules apply.');
    } finally {
      setIsReviewSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await api.delete(`/reviews/${reviewId}`);
      toast.success('Review deleted.');
      loadData();
    } catch (err) {
      toast.error('Failed to delete review.');
    }
  };

  const formatTime = (timeString) => {
    if (!timeString) return '';
    return timeString.substring(0, 5);
  };

  if (loading || !turf) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="w-12 h-12 border-4 border-slate-800 border-t-primary-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden min-h-screen py-10">
      <div className="absolute top-20 right-10 glow-spot-emerald opacity-10"></div>
      <div className="absolute bottom-20 left-10 glow-spot-cyan opacity-10"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
        
        {/* Main Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Turf Images, Details & Reviews */}
          <div className="lg:col-span-8 space-y-8 text-left">
            
            {/* Gallery card */}
            <div className="glass-card rounded-[32px] overflow-hidden border border-white/5 shadow-2xl relative">
              <div className="h-96 w-full bg-slate-900">
                <img 
                  src={turf.images && turf.images.length > 0 ? turf.images[0] : 'https://images.unsplash.com/photo-1608248597481-496100c80836?q=80&w=600'} 
                  alt={turf.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Title & Info Panel */}
              <div className="p-8 space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="space-y-2">
                    <h1 className="text-3xl font-extrabold text-white tracking-tight">{turf.name}</h1>
                    <div className="flex items-center space-x-2 text-slate-400 text-sm">
                      <MapPin className="h-4 w-4 text-primary-500 shrink-0" />
                      <span>{turf.address}, {turf.city}, {turf.state}</span>
                    </div>
                  </div>
                  
                  {/* Actions (Favorite) */}
                  {(!isAuthenticated || isCustomer) && (
                    <button
                      onClick={toggleFavorite}
                      className={`flex items-center space-x-2 px-5 h-11 border rounded-xl font-semibold text-sm transition-all duration-200 ${
                        isFavorite 
                          ? 'bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20' 
                          : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-850'
                      }`}
                    >
                      <Heart className={`h-4.5 w-4.5 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
                      <span>{isFavorite ? 'Bookmarked' : 'Add to Favorites'}</span>
                    </button>
                  )}
                </div>

                {/* Specs grids */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-t border-b border-white/5 text-slate-300">
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Hourly Price</p>
                    <p className="text-lg font-bold text-white flex items-center">
                      <span>₹{turf.pricePerHour}</span>
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Ground Size</p>
                    <p className="text-lg font-bold text-white">{turf.groundSize} sq.yd</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Pitch Type</p>
                    <p className="text-lg font-bold text-white">{turf.pitchType}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Rating</p>
                    <p className="text-lg font-bold text-white flex items-center space-x-1">
                      <Star className="h-4.5 w-4.5 fill-yellow-500 text-yellow-500" />
                      <span>{turf.averageRating ? turf.averageRating.toFixed(1) : '4.5'}</span>
                    </p>
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-3">
                  <h3 className="text-lg font-bold text-white">About the Ground</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{turf.description}</p>
                </div>

                {/* Facilities List */}
                <div className="space-y-3">
                  <h3 className="text-lg font-bold text-white">Facilities & Amenities</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {turf.facilities && turf.facilities.map((fac, idx) => (
                      <div key={idx} className="flex items-center space-x-2 px-3 py-2 bg-slate-900/60 border border-white/5 rounded-xl text-xs text-slate-300">
                        <ShieldCheck className="h-4 w-4 text-primary-400 shrink-0" />
                        <span>{fac}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Reviews Section */}
            <div className="glass-card p-8 rounded-[32px] border border-white/5 space-y-8">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <h3 className="text-xl font-bold text-white flex items-center space-x-2">
                  <MessageSquare className="h-5 w-5 text-primary-400" />
                  <span>Reviews ({reviews.length})</span>
                </h3>
              </div>

              {/* Review Input for Customers */}
              {isAuthenticated && isCustomer && (
                <form onSubmit={handleAddReview} className="space-y-4 p-5 bg-slate-900/40 border border-white/5 rounded-2xl">
                  <h4 className="text-sm font-bold text-white">Write a Review</h4>
                  <div className="flex items-center space-x-4">
                    <span className="text-xs font-semibold text-slate-400">Rating:</span>
                    <div className="flex space-x-1">
                      {[1, 2, 3, 4, 5].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setRating(val)}
                          className="focus:outline-none"
                        >
                          <Star className={`h-5 w-5 ${val <= rating ? 'fill-yellow-500 text-yellow-500' : 'text-slate-700'}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <textarea
                      rows="3"
                      placeholder="Share your playing experience... (bounce quality, lights, parking convenience)"
                      className="form-input w-full text-sm"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      required
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={isReviewSubmitting}
                    className="flex items-center justify-center space-x-2 px-6 h-10 bg-primary-500 text-slate-950 font-bold text-xs rounded-xl disabled:opacity-50"
                  >
                    <span>Submit Review</span>
                  </button>
                </form>
              )}

              {/* Review List */}
              <div className="space-y-6">
                {reviews.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-6">No reviews yet for this turf. Be the first to play and review!</p>
                ) : (
                  reviews.map((rev) => (
                    <div key={rev.id} className="pb-6 border-b border-white/5 last:border-b-0 space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-bold text-sm text-white">{rev.customerName || 'Cricket Player'}</h4>
                          <div className="flex space-x-1 mt-1">
                            {[1, 2, 3, 4, 5].map((val) => (
                              <Star key={val} className={`h-3.5 w-3.5 ${val <= rev.rating ? 'fill-yellow-500 text-yellow-500' : 'text-slate-800'}`} />
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className="text-xs text-slate-500">{rev.createdAt ? rev.createdAt.split('T')[0] : 'Today'}</span>
                          {/* If review belongs to user or admin, allow deleting */}
                          {(user?.id === rev.customerId || user?.role === 'ADMIN') && (
                            <button 
                              onClick={() => handleDeleteReview(rev.id)}
                              className="text-slate-500 hover:text-red-400 p-1"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-sm text-slate-400 leading-relaxed">{rev.comment}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Date Selection & Slot Booking */}
          <div className="lg:col-span-4 space-y-6">
            
            {bookingSuccess ? (
              <div className="glass-card p-8 rounded-3xl border border-primary-500/20 text-center space-y-6">
                <div className="p-4 w-16 h-16 bg-primary-500/10 text-primary-400 rounded-full flex items-center justify-center mx-auto shadow-glass-glow">
                  <ShieldCheck className="h-8 w-8 animate-bounce" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-white">Booking Requested!</h3>
                  <p className="text-sm text-slate-400">
                    Your booking was submitted successfully. The turf owner has been notified to review and approve your request.
                  </p>
                </div>
                <button
                  onClick={() => navigate('/customer')}
                  className="w-full py-3 bg-gradient-to-r from-primary-600 to-primary-500 text-slate-950 font-bold rounded-xl text-sm"
                >
                  View My Bookings
                </button>
              </div>
            ) : (
              <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-6 text-left sticky top-24">
                <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                  <CalendarIcon className="h-5 w-5 text-primary-400" />
                  <span>Select Slots</span>
                </h3>

                {/* Date Input */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400">Play Date</label>
                  <input
                    type="date"
                    min={localDateString()}
                    className="form-input w-full text-sm"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  />
                </div>

                {/* Slot List */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400">Available Timings</label>
                  {slotsLoading ? (
                    <div className="py-8 flex items-center justify-center">
                      <div className="w-6 h-6 border-2 border-slate-800 border-t-primary-500 rounded-full animate-spin"></div>
                    </div>
                  ) : slots.length === 0 ? (
                    <p className="text-xs text-slate-500 py-4 text-center">No slots generated for this date. Check another date.</p>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                      {slots.map((slot) => (
                        <button
                          key={slot.id}
                          disabled={!slot.available}
                          onClick={() => setSelectedSlot(slot)}
                          className={`py-2 px-3 text-xs font-semibold rounded-xl border text-center transition-all duration-200 ${
                            !slot.available
                              ? 'bg-slate-950/40 border-white/5 text-slate-650 cursor-not-allowed line-through'
                              : selectedSlot?.id === slot.id
                              ? 'bg-gradient-to-r from-primary-600 to-primary-500 border-transparent text-slate-950'
                              : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-primary-500/30'
                          }`}
                        >
                          {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Checkout Summary panel */}
                {selectedSlot && (
                  <div className="p-4 bg-slate-900/60 border border-white/5 rounded-2xl space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Booking Summary</h4>
                    <div className="space-y-2 text-sm text-slate-300">
                      <div className="flex justify-between">
                        <span>Date:</span>
                        <span className="font-semibold text-white">{selectedDate}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Time:</span>
                        <span className="font-semibold text-white">
                          {formatTime(selectedSlot.startTime)} - {formatTime(selectedSlot.endTime)}
                        </span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-white/5">
                        <span className="font-bold text-white">Total Amount:</span>
                        <span className="font-extrabold text-primary-400">₹{turf.pricePerHour}</span>
                      </div>
                    </div>

                    <button
                      onClick={handleBooking}
                      disabled={isBookingSubmitting}
                      className="w-full h-12 flex items-center justify-center space-x-2 bg-gradient-to-r from-primary-600 to-primary-500 text-slate-950 font-extrabold rounded-xl text-sm"
                    >
                      {isBookingSubmitting ? (
                        <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <>
                          <span>Checkout & Confirm</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

export default TurfDetails;
