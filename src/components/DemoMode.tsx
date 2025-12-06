import { Sparkles, FileText } from 'lucide-react';

interface DemoModeProps {
  onLoadDemo: () => void;
}

export function DemoMode({ onLoadDemo }: DemoModeProps) {
  return (
    <div className="section bg-gradient-to-br from-primary-50 to-white dark:from-primary-900/20 dark:to-gray-800 border-2 border-dashed border-primary-300 dark:border-primary-700">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
          <Sparkles className="w-8 h-8 text-primary-600 dark:text-primary-400" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
          Try Demo Mode
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mb-4 max-w-md mx-auto">
          Want to see how A.M.A. works? Load a sample analysis report to explore all features without uploading files.
        </p>
        <button
          onClick={onLoadDemo}
          className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 dark:bg-primary-700 dark:hover:bg-primary-800 text-white rounded-lg font-medium transition-colors shadow-sm hover:shadow"
        >
          <FileText className="w-5 h-5" />
          Load Demo Report
        </button>
      </div>
    </div>
  );
}

