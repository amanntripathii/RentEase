import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../utils/formatters';
import toast from 'react-hot-toast';
import { ShieldCheckIcon } from '@heroicons/react/24/outline';

export default function AdminLogin() {
  const { adminLogin, isAdmin } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    document.title = 'Admin Login — RentEase';
    if (isAdmin) navigate('/admin/dashboard', { replace: true });
  }, [isAdmin]);

  const onSubmit = async (data) => {
    try {
      await adminLogin(data);
      toast.success('Admin access granted');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-accent-500 to-accent-700 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-glow-accent">
            <ShieldCheckIcon className="w-8 h-8 text-white" />
          </div>
          <h1 className="font-display font-bold text-2xl text-dark-50 mb-2">Admin Portal</h1>
          <p className="text-dark-400 text-sm">RentEase administration access</p>
        </div>

        <div className="glass-card p-8 border-accent-500/20">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            <div>
              <label className="label">Admin Email</label>
              <input type="email" {...register('email', { required: 'Email required' })} className={`input ${errors.email ? 'input-error' : ''}`} placeholder="admin@rentease.com" />
            </div>
             <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('password', { required: 'Password required' })}
                  className={`input pr-10 ${errors.password ? 'input-error' : ''}`}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-200 focus:outline-none"
                >
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
            <button type="submit" disabled={isSubmitting} className="btn-accent w-full justify-center py-3">
              {isSubmitting ? 'Authenticating…' : 'Sign In to Admin'}
            </button>
          </form>
        </div>

        <div className="mt-4 p-3 bg-dark-800/50 rounded-xl border border-dark-700/40 text-center">
          <p className="text-dark-500 text-xs">Demo: <span className="text-dark-300 font-mono">admin@rentease.com</span> / <span className="text-dark-300 font-mono">Admin@123</span></p>
        </div>

        <div className="text-center mt-4 space-y-2">
          <p className="text-dark-400 text-sm">
            Need an admin account?{' '}
            <Link to="/admin/register" className="text-accent-400 hover:text-accent-300 font-medium transition-colors">Sign up</Link>
          </p>
          <Link to="/" className="text-dark-500 hover:text-dark-300 text-sm transition-colors block mt-2">← Back to website</Link>
        </div>
      </div>
    </div>
  );
}
