import { useState } from 'react';
import { Download, Share, Eye, EyeOff } from 'lucide-react';
import { Report } from '../types';

interface ReportViewerProps {
  report: Report;
  onClose: () => void;
}

export function ReportViewer({ report, onClose }: ReportViewerProps) {
  const [showFullText, setShowFullText] = useState(false);

  const handleDownload = () => {
    const blob = new Blob([report.markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-${new Date().toISOString()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Analysis Report',
        text: `Report: ${report.title}`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{report.title}</h2>
              <p className="text-sm text-gray-500 mt-1">
                Generated on {new Date(report.createdAt).toLocaleDateString()}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          <div className="prose prose-lg max-w-none">
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h3 className="text-lg font-semibold mb-2">Summary</h3>
              <p className="text-gray-700">
                {showFullText ? report.summary : `${report.summary.slice(0, 300)}...`}
              </p>
              {report.summary.length > 300 && (
                <button
                  onClick={() => setShowFullText(!showFullText)}
                  className="text-blue-600 hover:text-blue-800 text-sm mt-2 flex items-center gap-1"
                >
                  {showFullText ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  {showFullText ? 'Show less' : 'Show more'}
                </button>
              )}
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-2">Full Report</h3>
              <pre className="whitespace-pre-wrap text-sm text-gray-700 font-mono">
                {report.markdown}
              </pre>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
          <button
            onClick={handleShare}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 flex items-center gap-2"
          >
            <Share className="w-4 h-4" />
            Share
          </button>
          <button
            onClick={handleDownload}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Download
          </button>
        </div>
      </div>
    </div>
  );
}
