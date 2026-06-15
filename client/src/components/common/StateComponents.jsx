import { ExclamationCircleIcon, FolderOpenIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

export function EmptyState({ icon: Icon = FolderOpenIcon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 bg-dark-800 rounded-2xl flex items-center justify-center mb-4 border border-dark-700/50">
        <Icon className="w-8 h-8 text-dark-500" />
      </div>
      <h3 className="text-lg font-semibold text-dark-200 mb-2">{title}</h3>
      {description && <p className="text-dark-500 text-sm max-w-sm mb-6">{description}</p>}
      {action && action}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 bg-danger-500/10 rounded-2xl flex items-center justify-center mb-4 border border-danger-500/20">
        <ExclamationCircleIcon className="w-8 h-8 text-danger-400" />
      </div>
      <h3 className="text-lg font-semibold text-dark-200 mb-2">Something went wrong</h3>
      <p className="text-dark-500 text-sm max-w-sm mb-6">{message || 'An unexpected error occurred.'}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary btn-sm">Try Again</button>
      )}
    </div>
  );
}

export function LoadingSpinner({ size = 'md', className = '' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' };
  return (
    <div className={`${sizes[size]} border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin ${className}`} />
  );
}

export function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <LoadingSpinner size="lg" />
    </div>
  );
}
