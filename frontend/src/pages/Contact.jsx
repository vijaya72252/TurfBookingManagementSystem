import React from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { Mail, Phone, MapPin, Send, HelpCircle } from 'lucide-react';

const Contact = () => {
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const onSubmit = (data) => {
    console.log('Contact form data', data);
    toast.success('Your message has been sent successfully! We will get back to you soon.');
    reset();
  };

  return (
    <div className="relative overflow-hidden min-h-screen py-16 sm:py-24">
      <div className="absolute top-20 right-10 glow-spot-cyan opacity-20"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <h1 className="text-xs font-bold uppercase tracking-widest text-primary-400">Contact Us</h1>
          <h2 className="text-4xl font-extrabold text-white">We'd Love to Hear From You</h2>
          <p className="text-slate-400">
            Have questions about slot bookings, turf registrations, or corporate events? Drop us a line and our team will assist you.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Column - Contact Details */}
          <div className="lg:col-span-4 space-y-6">
            <div className="glass-card p-6 rounded-2xl border border-white/5 flex items-start space-x-4">
              <div className="p-3 bg-primary-500/10 rounded-xl text-primary-400">
                <MapPin className="h-6 w-6" />
              </div>
              <div className="text-left">
                <h4 className="font-bold text-white">Our Location</h4>
                <p className="text-sm text-slate-400 mt-1 leading-relaxed">
                  123 Cricket Stadium Lane, Hyderabad, Telangana, India
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/5 flex items-start space-x-4">
              <div className="p-3 bg-primary-500/10 rounded-xl text-primary-400">
                <Phone className="h-6 w-6" />
              </div>
              <div className="text-left">
                <h4 className="font-bold text-white">Phone Support</h4>
                <p className="text-sm text-slate-400 mt-1">+91 98765 43210</p>
                <p className="text-xs text-slate-500">Mon - Sun: 8 AM - 10 PM</p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/5 flex items-start space-x-4">
              <div className="p-3 bg-primary-500/10 rounded-xl text-primary-400">
                <Mail className="h-6 w-6" />
              </div>
              <div className="text-left">
                <h4 className="font-bold text-white">Email Address</h4>
                <p className="text-sm text-slate-400 mt-1">support@cricturf.com</p>
                <p className="text-sm text-slate-400">sales@cricturf.com</p>
              </div>
            </div>
          </div>

          {/* Right Column - Feedback Form */}
          <div className="lg:col-span-8">
            <div className="glass-card p-8 rounded-3xl border border-white/5">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 text-left">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Name */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-300">Your Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. John Doe"
                      className="form-input w-full"
                      {...register('name', { required: 'Name is required' })}
                    />
                    {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
                  </div>

                  {/* Email */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-300">Your Email</label>
                    <input 
                      type="email" 
                      placeholder="e.g. john@example.com"
                      className="form-input w-full"
                      {...register('email', { 
                        required: 'Email is required',
                        pattern: { value: /^\S+@\S+$/i, message: 'Invalid email format' }
                      })}
                    />
                    {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
                  </div>
                </div>

                {/* Subject */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300">Subject</label>
                  <input 
                    type="text" 
                    placeholder="How can we help you?"
                    className="form-input w-full"
                    {...register('subject', { required: 'Subject is required' })}
                  />
                  {errors.subject && <p className="text-xs text-red-400 mt-1">{errors.subject.message}</p>}
                </div>

                {/* Message */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300">Message</label>
                  <textarea 
                    rows="5"
                    placeholder="Type your message here..."
                    className="form-input w-full resize-none"
                    {...register('message', { required: 'Message is required' })}
                  ></textarea>
                  {errors.message && <p className="text-xs text-red-400 mt-1">{errors.message.message}</p>}
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  className="flex items-center justify-center space-x-2 px-8 h-12 bg-gradient-to-r from-primary-600 to-primary-500 text-slate-950 font-extrabold text-sm rounded-xl hover:opacity-95 shadow-glass-glow hover:scale-[1.01] active:scale-95 transition-all duration-200"
                >
                  <span>Send Message</span>
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Contact;
