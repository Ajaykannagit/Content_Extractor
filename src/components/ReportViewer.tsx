import { useState } from 'react';
import { Download, RefreshCw, FileText, Sparkles, FileJson, FileType } from 'lucide-react';
import { GeneratedReport, ReportTone } from '../types';

interface ReportViewerProps {
  report: GeneratedReport;
  onRegenerateReport?: (tone: ReportTone) => void;
}

export function ReportViewer({ report, onRegenerateReport }: ReportViewerProps) {
  const [regenerating, setRegenerating] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handleDownload = (format: 'markdown' | 'json' | 'pdf') => {
    setExporting(true);
    
    try {
      if (format === 'markdown') {
        downloadMarkdown();
      } else if (format === 'json') {
        downloadJSON();
      } else if (format === 'pdf') {
        downloadPDF();
      }
    } catch (error) {
      console.error('Export error:', error);
    } finally {
      setTimeout(() => setExporting(false), 1000);
    }
  };

  const downloadMarkdown = () => {
    const content = formatReportAsMarkdown(report);
    const blob = new Blob([content], { type: 'text/markdown' });
    downloadBlob(blob, `report-${report.id}.md`);
  };

  const downloadJSON = () => {
    const jsonContent = JSON.stringify(report, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json' });
    downloadBlob(blob, `report-${report.id}.json`);
  };

  const downloadPDF = () => {
    // Create HTML content for PDF
    const htmlContent = generatePDFHTML(report);
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 250);
    }
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const generatePDFHTML = (report: GeneratedReport): string => {
    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Analysis Report - ${report.id}</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
    h1 { color: #0284c7; border-bottom: 3px solid #0284c7; padding-bottom: 10px; }
    h2 { color: #0369a1; margin-top: 30px; }
    h3 { color: #075985; margin-top: 20px; }
    .meta { color: #666; font-size: 14px; margin-bottom: 30px; }
    ul { line-height: 1.8; }
    .section { margin-bottom: 25px; }
    @media print { body { padding: 20px; } }
  </style>
</head>
<body>
  <h1>AI Media Analysis Report</h1>
  <div class="meta">
    <p><strong>Report ID:</strong> ${report.id}</p>
    <p><strong>Style:</strong> ${report.report_tone}</p>
    <p><strong>Generated:</strong> ${new Date(report.created_at).toLocaleString()}</p>
  </div>
  
  <div class="section">
    <h2>Executive Summary</h2>
    <p>${report.executive_summary}</p>
  </div>
  
  ${report.key_insights.length > 0 ? `
  <div class="section">
    <h2>Key Insights</h2>
    <ul>
      ${report.key_insights.map(insight => `<li>${insight}</li>`).join('')}
    </ul>
  </div>
  ` : ''}
  
  ${report.highlights.length > 0 ? `
  <div class="section">
    <h2>Highlights</h2>
    <ul>
      ${report.highlights.map(highlight => `<li>${highlight}</li>`).join('')}
    </ul>
  </div>
  ` : ''}
  
  ${report.recommendations.length > 0 ? `
  <div class="section">
    <h2>Recommendations</h2>
    <ul>
      ${report.recommendations.map(rec => `<li>${rec}</li>`).join('')}
    </ul>
  </div>
  ` : ''}
</body>
</html>`;
  };

  const handleRegenerate = async (tone: ReportTone) => {
    if (!onRegenerateReport) return;
    
    setRegenerating(true);
    try {
      await onRegenerateReport(tone);
    } catch (error) {
      console.error('Error regenerating report:', error);
    } finally {
      setRegenerating(false);
    }
  };

  const formatReportAsMarkdown = (report: GeneratedReport): string => {
    let markdown = `# Analysis Report\n\n`;
    markdown += `**Report ID:** ${report.id}\n`;
    markdown += `**Tone:** ${report.report_tone}\n`;
    markdown += `**Created:** ${new Date(report.created_at).toLocaleString()}\n\n`;
    
    markdown += `## Executive Summary\n\n${report.executive_summary}\n\n`;
    
    if (report.key_insights.length > 0) {
      markdown += `## Key Insights\n\n`;
      report.key_insights.forEach(insight => {
        markdown += `- ${insight}\n`;
      });
      markdown += `\n`;
    }
    
    if (report.highlights.length > 0) {
      markdown += `## Highlights\n\n`;
      report.highlights.forEach(highlight => {
        markdown += `- ${highlight}\n`;
      });
      markdown += `\n`;
    }
    
    if (report.recommendations.length > 0) {
      markdown += `## Recommendations\n\n`;
      report.recommendations.forEach(rec => {
        markdown += `- ${rec}\n`;
      });
      markdown += `\n`;
    }
    
    return markdown;
  };

  const toneOptions: { value: ReportTone; label: string }[] = [
    { value: 'executive', label: 'Executive' },
    { value: 'research', label: 'Research' },
    { value: 'student', label: 'Student' },
    { value: 'bullet', label: 'Bullet Points' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <FileText className="w-8 h-8 text-primary-600 dark:text-primary-400" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Analysis Report
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Generated on {new Date(report.created_at).toLocaleDateString()} • {report.report_tone} style
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {onRegenerateReport && (
            <div className="relative group">
              <button
                onClick={() => handleRegenerate(report.report_tone)}
                disabled={regenerating}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors dark:bg-gray-700 dark:hover:bg-gray-600"
              >
                <RefreshCw className={`w-4 h-4 ${regenerating ? 'animate-spin' : ''}`} />
                {regenerating ? 'Regenerating...' : 'Regenerate'}
              </button>
              
              {!regenerating && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                  <div className="p-2 space-y-1">
                    {toneOptions.map(option => (
                      <button
                        key={option.value}
                        onClick={() => handleRegenerate(option.value)}
                        className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          
          {/* Export Dropdown */}
          <div className="relative group">
            <button
              onClick={() => handleDownload('markdown')}
              disabled={exporting}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors dark:bg-primary-700 dark:hover:bg-primary-800"
            >
              {exporting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Exporting...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Export
                </>
              )}
            </button>
            
            {!exporting && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                <div className="p-2 space-y-1">
                  <button
                    onClick={() => handleDownload('markdown')}
                    className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors flex items-center gap-2"
                  >
                    <FileText className="w-4 h-4" />
                    Markdown (.md)
                  </button>
                  <button
                    onClick={() => handleDownload('json')}
                    className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors flex items-center gap-2"
                  >
                    <FileJson className="w-4 h-4" />
                    JSON (.json)
                  </button>
                  <button
                    onClick={() => handleDownload('pdf')}
                    className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors flex items-center gap-2"
                  >
                    <FileType className="w-4 h-4" />
                    PDF (Print)
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {/* Executive Summary */}
        <div className="section">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            Executive Summary
          </h3>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
            {report.executive_summary}
          </p>
        </div>

        {/* Key Insights */}
        {report.key_insights && report.key_insights.length > 0 && (
          <div className="section">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
              Key Insights
            </h3>
            <ul className="space-y-2">
              {report.key_insights.map((insight, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400 flex items-center justify-center text-sm font-semibold mt-0.5">
                    {index + 1}
                  </span>
                  <p className="text-gray-700 dark:text-gray-300 flex-1">{insight}</p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Highlights */}
        {report.highlights && report.highlights.length > 0 && (
          <div className="section">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
              Highlights
            </h3>
            <ul className="space-y-2">
              {report.highlights.map((highlight, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-2 h-2 rounded-full bg-yellow-400 mt-2"></span>
                  <p className="text-gray-700 dark:text-gray-300 flex-1">{highlight}</p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Contradictions */}
        {report.contradictions && report.contradictions.length > 0 && (
          <div className="section">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
              Contradictions
            </h3>
            <ul className="space-y-3">
              {report.contradictions.map((contradiction, index) => (
                <li key={index} className="border-l-4 border-red-400 pl-4">
                  <p className="text-gray-700 dark:text-gray-300">{contradiction.description}</p>
                  {contradiction.sources && contradiction.sources.length > 0 && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      Sources: {contradiction.sources.join(', ')}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Trends & Patterns */}
        {report.trends_patterns && report.trends_patterns.length > 0 && (
          <div className="section">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
              Trends & Patterns
            </h3>
            <div className="space-y-4">
              {report.trends_patterns.map((trend, index) => (
                <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">{trend.title}</h4>
                  <p className="text-gray-700 dark:text-gray-300">{trend.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {report.recommendations && report.recommendations.length > 0 && (
          <div className="section">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
              Recommendations
            </h3>
            <ul className="space-y-2">
              {report.recommendations.map((recommendation, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-2 h-2 rounded-full bg-green-400 mt-2"></span>
                  <p className="text-gray-700 dark:text-gray-300 flex-1">{recommendation}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
