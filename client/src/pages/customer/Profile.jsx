import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/auth.service';
import { getErrorMessage, formatDate } from '../../utils/formatters';
import { PageLoader } from '../../components/common/StateComponents';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { UserIcon, EnvelopeIcon, PhoneIcon, KeyIcon, CalendarIcon } from '@heroicons/react/24/outline';

export default function Profile() {
  const { user, updateUserState } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(user?.profile_pic || '');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const { register, handleSubmit, formState: { errors, isDirty } } = useForm({
    defaultValues: { name: user?.name || '', phone: user?.phone || '' },
  });

  useEffect(() => { document.title = 'Profile — RentEase'; }, []);

  useEffect(() => {
    if (user?.profile_pic) {
      setPreviewUrl(user.profile_pic);
    }
  }, [user]);

  const handleProfilePicChange = async (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const localUrl = URL.createObjectURL(file);
      setPreviewUrl(localUrl);

      const formData = new FormData();
      formData.append('profile_pic', file);

      const toastId = toast.loading('Uploading profile picture...');
      try {
        const res = await authService.updateProfile(formData);
        updateUserState(res.data.data.user);
        setPreviewUrl(res.data.data.user.profile_pic);
        toast.success('Profile picture updated!', { id: toastId });
      } catch (err) {
        toast.error(getErrorMessage(err), { id: toastId });
        setPreviewUrl(user?.profile_pic || '');
      }
    }
  };

  const onSubmit = async (data) => {
    try {
      setSubmitting(true);
      const res = await authService.updateProfile(data);
      updateUserState(res.data.data.user);
      toast.success('Profile updated!');
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setSubmitting(false); }
  };

  if (!user) return <PageLoader />;

  return (
    <div className="page-container max-w-2xl">
      <h1 className="section-header text-3xl mb-8">My Profile</h1>

      {/* Avatar */}
      <div className="glass-card p-6 mb-6 flex items-center gap-5">
        <div className="relative group w-20 h-20 flex-shrink-0">
          {previewUrl ? (
            <img src={previewUrl} alt={user.name} className="w-20 h-20 rounded-2xl object-cover shadow-glow" />
          ) : (
            <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center text-white text-3xl font-bold font-display shadow-glow animate-scale-in">
              {user.name?.[0]?.toUpperCase()}
            </div>
          )}
          <label className="absolute inset-0 bg-black/60 rounded-2xl opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center cursor-pointer transition-all duration-200">
            <svg className="w-5 h-5 text-white mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="text-[10px] text-white font-semibold uppercase tracking-wider text-center px-1">Change</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleProfilePicChange}
            />
          </label>
        </div>
        <div>
          <h2 className="font-display font-bold text-xl text-dark-50">{user.name}</h2>
          <p className="text-dark-400 text-sm flex items-center gap-1.5"><EnvelopeIcon className="w-4 h-4" />{user.email}</p>
          <p className="text-dark-500 text-xs mt-1 flex items-center gap-1.5"><CalendarIcon className="w-3 h-3" />Member since {formatDate(user.created_at)}</p>
        </div>
      </div>

      {/* Edit Form */}
      <div className="glass-card p-6">
        <h3 className="font-semibold text-dark-100 mb-5 flex items-center gap-2"><UserIcon className="w-5 h-5 text-primary-400" />Edit Profile</h3>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <input {...register('name', { required: 'Required', minLength: { value: 2, message: 'At least 2 characters' } })} className={`input ${errors.name ? 'input-error' : ''}`} />
            {errors.name && <p className="text-danger-400 text-xs mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="label">Phone</label>
            <input {...register('phone')} className="input" placeholder="9876543210" />
          </div>

          <div className="border-t border-dark-700/60 pt-4 mt-4">
            <h4 className="text-dark-300 text-sm font-medium mb-4 flex items-center gap-2"><KeyIcon className="w-4 h-4 text-warning-500" />Change Password (optional)</h4>
            <div className="space-y-3">
              <div>
                <label className="label text-xs">Current Password</label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    {...register('currentPassword')}
                    className="input pr-10"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-200 focus:outline-none"
                  >
                    {showCurrentPassword ? (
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
              <div>
                <label className="label text-xs">New Password</label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    {...register('newPassword', { minLength: { value: 6, message: 'At least 6 characters' } })}
                    className="input pr-10"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-200 focus:outline-none"
                  >
                    {showNewPassword ? (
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
                {errors.newPassword && <p className="text-danger-400 text-xs mt-1">{errors.newPassword.message}</p>}
              </div>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary py-3">
            {submitting ? 'Saving…' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
