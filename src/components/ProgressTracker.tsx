import { CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import type { ProcessingJob } from '../types';

interface ProgressTrackerProps {
  job: ProcessingJob;
}

export function ProgressTracker({ job }: ProgressTrackerProps) {
  const getStatusIcon = () => {
    switch (job.status) {
      case 'completed':
        return <CheckCircle2 className="w-8 h-8 text-green-500" />;
      case 'failed':
        return <AlertCircle className="w-8 h-8 text-red-500" />;
      default:
        return <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />;
    }
  };

  const getStatusColor = () => {
    switch (job.status) {
      case 'completed':
        return 'bg-green-500';
      case 'failed':
        return 'bg-red-500';
      case 'processing':
        return 'bg-blue-500';
      default:
        return 'bg-gray-300';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center space-x-4 mb-6">
        {getStatusIcon()}
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900">
            {job.status === 'completed'
              ? 'Analysis Complete'
              : job.status === 'failed'
              ? 'Analysis Failed'
              : 'Processing...'}
          </h3>
          <p className="text-sm text-gray-500">{job.current_stage}</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Progress</span>
            <span className="font-medium">{job.progress_percentage}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
            <div
              className={`h-full ${getStatusColor()} transition-all duration-300 ease-out`}
              style={{ width: `${job.progress_percentage}%` }}
            />
          </div>
        </div>

        <div className="flex justify-between text-sm text-gray-600">
          <span>Files Processed</span>
          <span className="font-medium">
            {job.processed_files} / {job.total_files}
          </span>
        </div>

        {job.error_message && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">{job.error_message}</p>
          </div>
        )}

        {job.status === 'processing' && (
          <div className="mt-4 space-y-2">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
              <span>Extracting text from files...</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <div className="w-2 h-2 bg-gray-300 rounded-full" />
              <span>Analyzing content with AI...</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <div className="w-2 h-2 bg-gray-300 rounded-full" />
              <span>Generating final report...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
