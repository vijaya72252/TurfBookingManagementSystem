import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { LogIn, Key, Mail, Eye, EyeOff, AlertCircle } from 'lucide-react';

const Login = () => {
  const { login, isAuthenticated, user } = useAuth();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isExpired = new URLSearchParams(location.search).get('expired') === 'true';

  const redirectAfterLogin = (role) => {
    const from = location.state?.from?.pathname;
    if (from) {
      navigate(from, { replace: true });
      return;
    }
    if (role === 'ADMIN') navigate('/admin');
    else if (role === 'TURF_OWNER') navigate('/owner');
    else navigate('/customer');
  };

  useEffect(() => {
    if (isAuthenticated && user) {
      redirectAfterLogin(user.role);
    }
  }, [isAuthenticated, user]);

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const userData = await login(data.email, data.password);
      toast.success(`Welcome back, ${userData.name}!`);
      redirectAfterLogin(userData.role);
    } catch (err) {
      toast.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex items-center justify-center min-h-[calc(100vh-80px)] py-12 px-4 sm:px-6 lg:px-8 bg-pitch-950 text-slate-100">
      {/* Glow spots */}
      <div className="absolute top-10 left-10 glow-spot-mint opacity-25"></div>
      <div className="absolute bottom-10 right-10 glow-spot-volt opacity-25"></div>

      <div className="max-w-md w-full relative z-10">
        <div className="glass-card p-8 rounded-[32px] border border-neon-mint/20 space-y-8 shadow-2xl">
          {/* Header */}
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-black tracking-tight text-white">Welcome Back</h2>
            <p className="text-sm text-slate-300">Sign in to book slots and manage your games</p>
          </div>

          {/* Session Expired Banner */}
          {isExpired && (
            <div className="flex items-center space-x-2 p-3 bg-neon-cyan/15 border border-neon-cyan/30 text-neon-cyan rounded-xl text-xs font-semibold">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>Your session has expired. Please sign in again.</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 text-left">
            {/* Email */}
            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-300 flex items-center space-x-2">
                <Mail className="h-4 w-4 text-neon-mint" />
                <span>Email Address</span>
              </label>
              <input
                type="email"
                placeholder="e.g. player@example.com"
                className="form-input w-full"
                {...register('email', {
                  required: 'Email address is required',
                  pattern: { value: /^\S+@\S+$/i, message: 'Invalid email format' }
                })}
              />
              {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-extrabold uppercase tracking-wider text-slate-300 flex items-center space-x-2">
                  <Key className="h-4 w-4 text-neon-mint" />
                  <span>Password</span>
                </label>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="form-input w-full pr-10"
                  {...register('password', { required: 'Password is required' })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-slate-400 hover:text-neon-mint"
                >
                  {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password.message}</p>}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-neon-primary flex items-center justify-center space-x-2 w-full h-12 text-sm font-black disabled:opacity-50"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-pitch-950 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Sign In</span>
                  <LogIn className="h-4 w-4 stroke-[2.5]" />
                </>
              )}
            </button>
          </form>

          {/* Footer link */}
          <div className="text-center text-xs text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="text-neon-mint font-bold hover:underline">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
