import { useState, useEffect, useCallback } from 'react';
import { FileText, LogOut, Sparkles, User, Bell } from 'lucide-react';
import { useAuth } from './hooks/useAuth';
import { useProcessingJob } from './hooks/useProcessingJob';
import { getUserJobs } from './services/firebaseService';
import { ThemeProvider } from './hooks/ThemeProvider';
import { ThemeToggle } from './components/ThemeToggle';
import { AuthForm } from './components/AuthForm';
import { FileUploader } from './components/FileUploader';
import { ProgressTracker } from './components/ProgressTracker';
import { ReportViewer } from './components/ReportViewer';
import { JobHistory } from './components/JobHistory';
import UserProfile from './components/UserProfile';
import NotificationCenter from './components/NotificationCenter';
import type { ProcessingJob, GeneratedReport, Notification } from './types';
import logo from './assets/logo.svg';

function App() {
  const { user, loading: authLoading, signIn, signUp, signOut } = useAuth();
  const { currentJob, isProcessing, startProcessing, regenerateReport } =
    useProcessingJob(user?.id);

  const [jobs, setJobs] = useState<ProcessingJob[]>([]);
  const [selectedReport, setSelectedReport] = useState<GeneratedReport | null>(
    null
  );
  const [loadingReport, setLoadingReport] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notificationCenter, setNotificationCenter] = useState(false);
  const [allowedFileTypes] = useState(['pdf', 'docx', 'jpg', 'jpeg', 'png', 'mp3', 'mp4', 'wav']);

  const addNotification = useCallback((type: 'info' | 'success' | 'error', message: string) => {
    const id = Date.now().toString();
    setNotifications(prev => [...prev, { id, message, type }]);

    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  }, []);

  const loadJobs = useCallback(async () => {
    if (!user) return;
    try {
      const jobs = await getUserJobs(user.uid, 10);
      setJobs(jobs);
    } catch (error) {
      console.error('Error loading jobs:', error);
      addNotification('error', 'Failed to load job history');
    }
  }, [user?.uid, addNotification]);

  useEffect(() => {
    if (!user) return;
    loadJobs();
  }, [user, loadJobs]);

  const handleSelectJob = useCallback((jobId: string) => {
    setLoadingReport(true);
    try {
      setTimeout(() => {
        setSelectedReport({
          id: `report-${jobId}`,
          job_id: jobId,
          executive_summary: "Sample report content",
          created_at: new Date().toISOString(),
          report_tone: "executive",
          key_insights: [],
          highlights: [],
          contradictions: [],
          trends_patterns: [],
          recommendations: []
        });
        setLoadingReport(false);
      }, 1000);
    } catch (error) {
      console.error('Error loading report:', error);
      addNotification('error', 'Failed to load report');
      setLoadingReport(false);
    }
  }, [addNotification]);

  useEffect(() => {
    if (currentJob?.status === 'completed') {
      if (currentJob?.id) {
        handleSelectJob(currentJob.id);
      }
      loadJobs();
      addNotification('success', 'Processing completed successfully!');
    } else if (currentJob?.status === 'failed') {
      addNotification('error', 'Processing failed. Please try again.');
    }
  }, [currentJob?.status, currentJob?.id, handleSelectJob, loadJobs, addNotification]);

  
  
  const handleFilesSelected = async (files: File[]) => {
    setSelectedReport(null);
    
    // File type validation
    const invalidFiles = files.filter(file => {
      const extension = file.name.split('.').pop()?.toLowerCase() || '';
      return !allowedFileTypes.includes(extension);
    });
    
    if (invalidFiles.length > 0) {
      addNotification('error', `Invalid file type(s): ${invalidFiles.map(f => f.name).join(', ')}`);
      return;
    }
    
    // Add notification for successful file selection
    addNotification('info', `${files.length} file${files.length > 1 ? 's' : ''} selected for processing`);
    
    try {
      await startProcessing(files);
      addNotification('info', 'Processing started');
    } catch (error) {
      console.error('Error starting processing:', error);
      addNotification('error', 'Failed to start processing');
    }
  };

  

  const handleRegenerateReport = async (tone: 'executive' | 'research' | 'student' | 'bullet') => {
    if (!currentJob) return;
    await regenerateReport(currentJob.id, tone);
    await handleSelectJob(currentJob.id);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <Sparkles className="w-12 h-12 text-blue-600 animate-pulse mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white dark:from-gray-900 dark:to-gray-800 flex items-center justify-center px-4">
        <div className="max-w-md w-full">
          <div className="text-center mb-6">
            <div className="w-14 h-14 mx-auto mb-3">
              <img src={logo} alt="Logo" className="w-full h-full" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">A.M.A.</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">From chaos to clarity</p>
          </div>
          <div className="section">
            <AuthForm onSignIn={signIn} onSignUp={signUp} />
          </div>
          <p className="text-xs text-center text-gray-500 dark:text-gray-400 mt-4">Use email or continue as guest</p>
        </div>
      </div>
    );
  }

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white dark:from-gray-900 dark:to-gray-800">
        <nav className="glass-panel">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 flex items-center justify-center">
                  <img src={logo} alt="Logo" className="w-full h-full" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                    A.M.A.
                  </h1>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    From chaos to clarity
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <ThemeToggle />
                <button
                  onClick={() => setNotificationCenter(true)}
                  className="p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors dark:text-gray-300 dark:hover:bg-gray-700 relative"
                >
                  <Bell className="h-5 w-5" />
                  {notifications.length > 0 && (
                    <span className="absolute top-0 right-0 w-2 h-2 bg-blue-600 rounded-full"></span>
                  )}
                </button>
                <button
                  onClick={() => setShowProfile(true)}
                  className="p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  <User className="h-5 w-5" />
                </button>
                <button
                  onClick={() => signOut()}
                  className="flex items-center space-x-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors dark:bg-primary-600 dark:hover:bg-primary-700"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="text-sm">Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              {!currentJob && !selectedReport && (
                <div className="section">
                  <div className="text-center mb-6">
                    <FileText className="w-16 h-16 text-primary-600 dark:text-primary-400 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                      Upload Media Files
                    </h2>
                    <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                      Upload up to 20 files (PDF, DOCX, images, audio, video) and
                      get a comprehensive AI-powered analysis with insights,
                      entities, and recommendations
                    </p>
                  </div>
                  <FileUploader
                    onFilesSelected={handleFilesSelected}
                    disabled={isProcessing}
                    allowedFileTypes={allowedFileTypes}
                    maxFileSize={50}
                    maxFiles={20}
                  />
                </div>
              )}

              {currentJob && (
                <div className="section">
                  <ProgressTracker job={currentJob} />
                </div>
              )}

              {selectedReport && !loadingReport && (
                <div className="section">
                  <ReportViewer
                    report={selectedReport}
                    onRegenerateReport={
                      currentJob?.id === selectedReport.job_id
                        ? handleRegenerateReport
                        : undefined
                    }
                  />
                </div>
              )}

              {loadingReport && (
                <div className="section p-12 text-center animate-pulse transition-colors">
                  <Sparkles className="w-12 h-12 text-primary-600 animate-pulse mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-300">Loading report...</p>
                </div>
              )}
            </div>

            <div className="lg:col-span-1">
              <div className="section">
                <JobHistory jobs={jobs} onSelectJob={handleSelectJob} />
              </div>
            </div>
          </div>
        </main>

        <footer className="mt-16 py-8 border-t border-gray-200 dark:border-gray-700 transition-colors">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-500 dark:text-gray-400">
            <p>AI-powered media analysis system</p>
          </div>
        </footer>
      </div>
      
      {notificationCenter && (
        <NotificationCenter 
          notifications={notifications}
          onClose={() => setNotificationCenter(false)}
        />
      )}
      
      {showProfile && (
        <UserProfile
          user={user}
          onClose={() => setShowProfile(false)}
        />
      )}
    </ThemeProvider>
  );
}

export default App;
