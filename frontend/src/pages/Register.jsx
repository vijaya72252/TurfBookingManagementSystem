import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { User, ShieldCheck, UserPlus, Info } from 'lucide-react';

const Register = () => {
  const { registerCustomer, registerOwner } = useAuth();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [roleTab, setRoleTab] = useState('CUSTOMER'); // 'CUSTOMER' or 'TURF_OWNER'
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      if (roleTab === 'CUSTOMER') {
        await registerCustomer({
          name: data.name,
          email: data.email,
          password: data.password,
          phone: data.phone,
        });
        toast.success('Registration successful! Welcome to CricTurf.');
        navigate('/customer');
      } else {
        await registerOwner({
          name: data.name,
          email: data.email,
          password: data.password,
          phone: data.phone,
        });
        toast.info('Registration request submitted! Your account is pending admin approval.');
        navigate('/login');
      }
    } catch (err) {
      toast.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex items-center justify-center min-h-[calc(100vh-80px)] py-12 px-4 sm:px-6 lg:px-8 bg-pitch-950 text-slate-100">
      {/* Glow spots */}
      <div className="absolute top-10 right-10 glow-spot-mint opacity-25"></div>
      <div className="absolute bottom-10 left-10 glow-spot-volt opacity-25"></div>

      <div className="max-w-md w-full relative z-10">
        <div className="glass-card p-8 rounded-[32px] border border-neon-mint/20 space-y-6 shadow-2xl">
          {/* Header */}
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-black tracking-tight text-white">Create Account</h2>
            <p className="text-sm text-slate-300">Join CricTurf to lock slots or host arena grounds</p>
          </div>

          {/* Role Tab Toggle */}
          <div className="flex p-1 bg-pitch-900 border border-white/10 rounded-2xl">
            <button
              onClick={() => setRoleTab('CUSTOMER')}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 text-xs font-black rounded-xl transition-all duration-200 ${
                roleTab === 'CUSTOMER'
                  ? 'btn-neon-primary'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <User className="h-4 w-4 stroke-[2.5]" />
              <span>Player</span>
            </button>
            <button
              onClick={() => setRoleTab('TURF_OWNER')}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 text-xs font-black rounded-xl transition-all duration-200 ${
                roleTab === 'TURF_OWNER'
                  ? 'btn-neon-volt'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="h-4 w-4 stroke-[2.5]" />
              <span>Turf Owner</span>
            </button>
          </div>

          {/* Pending State Information alert for owner */}
          {roleTab === 'TURF_OWNER' && (
            <div className="flex items-start space-x-2 p-3.5 bg-neon-mint/10 border border-neon-mint/30 text-neon-mint rounded-xl text-xs text-left">
              <Info className="h-4.5 w-4.5 shrink-0 text-neon-mint mt-0.5" />
              <span>
                <strong>Note:</strong> Turf Owner registrations require admin verification. Account status starts as <strong>PENDING</strong> and you will be notified upon activation.
              </span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-300">Full Name</label>
              <input
                type="text"
                placeholder="e.g. Robin Sharma"
                className="form-input w-full"
                {...register('name', {
                  required: 'Full name is required',
                  minLength: { value: 2, message: 'Name must be at least 2 characters' }
                })}
              />
              {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
            </div>

            {/* Email Address */}
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-300">Email Address</label>
              <input
                type="email"
                placeholder="e.g. robin@example.com"
                className="form-input w-full"
                {...register('email', {
                  required: 'Email address is required',
                  pattern: { value: /^\S+@\S+$/i, message: 'Invalid email format' }
                })}
              />
              {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
            </div>

            {/* Phone Number */}
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-300">Phone Number</label>
              <input
                type="tel"
                placeholder="e.g. 9876543210"
                className="form-input w-full"
                {...register('phone', {
                  required: 'Phone number is required',
                  minLength: { value: 10, message: 'Phone must be at least 10 digits' },
                  maxLength: { value: 15, message: 'Phone must be at most 15 digits' }
                })}
              />
              {errors.phone && <p className="text-xs text-red-400 mt-1">{errors.phone.message}</p>}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-300">Password</label>
              <input
                type="password"
                placeholder="Minimum 6 characters"
                className="form-input w-full"
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 6, message: 'Password must be at least 6 characters' }
                })}
              />
              {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password.message}</p>}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-neon-primary flex items-center justify-center space-x-2 w-full h-12 mt-6 text-sm font-black disabled:opacity-50"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-pitch-950 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Create Account</span>
                  <UserPlus className="h-4 w-4 stroke-[2.5]" />
                </>
              )}
            </button>
          </form>

          {/* Footer link */}
          <div className="text-center text-xs text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="text-neon-mint font-bold hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
