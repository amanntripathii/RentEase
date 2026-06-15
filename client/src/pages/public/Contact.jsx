import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { EnvelopeIcon, PhoneIcon, MapPinIcon } from '@heroicons/react/24/outline';

export default function Contact() {
  useEffect(() => { document.title = 'Contact — RentEase'; }, []);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    await new Promise((r) => setTimeout(r, 1000)); // Simulate send
    toast.success('Message sent! We\'ll respond within 24 hours.');
    reset();
  };

  return (
    <div className="page-container max-w-5xl">
      <div className="text-center mb-12">
        <h1 className="font-display font-bold text-4xl text-dark-50 mb-4">Contact <span className="text-gradient">Us</span></h1>
        <p className="text-dark-400">Have questions? We're here to help, 7 days a week.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contact Info */}
        <div className="space-y-4">
          {[
            { icon: EnvelopeIcon, title: 'Email', value: 'support@rentease.com', sub: 'Response within 24h' },
            { icon: PhoneIcon, title: 'Phone', value: '1800-0000-0000', sub: '9 AM – 9 PM, Mon-Sat' },
            { icon: MapPinIcon, title: 'HQ', value: 'Bangalore, Karnataka', sub: 'Serving 25+ cities' },
          ].map((item) => (
            <div key={item.title} className="glass-card p-5 flex gap-4">
              <div className="w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <item.icon className="w-5 h-5 text-primary-400" />
              </div>
              <div>
                <p className="text-dark-400 text-xs mb-0.5">{item.title}</p>
                <p className="font-semibold text-dark-100 text-sm">{item.value}</p>
                <p className="text-dark-600 text-xs">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Form */}
        <div className="lg:col-span-2 glass-card p-8">
          <h2 className="font-display font-semibold text-xl text-dark-100 mb-6">Send a Message</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Name</label>
                <input {...register('name', { required: 'Required' })} className={`input ${errors.name ? 'input-error' : ''}`} placeholder="Your name" />
              </div>
              <div>
                <label className="label">Email</label>
                <input type="email" {...register('email', { required: 'Required' })} className={`input ${errors.email ? 'input-error' : ''}`} placeholder="you@example.com" />
              </div>
            </div>
            <div>
              <label className="label">Subject</label>
              <input {...register('subject', { required: 'Required' })} className={`input ${errors.subject ? 'input-error' : ''}`} placeholder="How can we help?" />
            </div>
            <div>
              <label className="label">Message</label>
              <textarea {...register('message', { required: 'Required', minLength: { value: 20, message: 'At least 20 characters' } })} rows={5} className={`input resize-none ${errors.message ? 'input-error' : ''}`} placeholder="Describe your query in detail…" />
              {errors.message && <p className="text-danger-400 text-xs mt-1">{errors.message.message}</p>}
            </div>
            <button type="submit" disabled={isSubmitting} className="btn-primary py-3 px-8">
              {isSubmitting ? 'Sending…' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
