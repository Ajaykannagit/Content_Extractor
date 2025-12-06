import { FileText, LogOut, Sparkles, User, Bell } from 'lucide-react';
import { ThemeProvider } from './hooks/ThemeProvider';
import { ThemeToggle } from './components/ThemeToggle';
import { AuthForm } from './components/AuthForm';
import { FileUploader } from './components/FileUploader';
import { ProgressTracker } from './components/ProgressTracker';
import { ReportViewer } from './components/ReportViewer';
import { JobHistory } from './components/JobHistory';
import UserProfile from './components/UserProfile';
import NotificationCenter from './components/NotificationCenter';
import { DemoMode } from './components/DemoMode';
import logo from './assets/logo.svg';
import { useAppLogic } from './hooks/useAppLogic';

function App() {
  const {
    user,
    authLoading,
    signIn,
    signUp,
    signOut,
    currentJob,
    isProcessing,
    jobs,
    selectedReport,
    loadingReport,
    showProfile,
    setShowProfile,
    notifications,
    notificationCenter,
    setNotificationCenter,
    allowedFileTypes,
    handleSelectJob,
    handleFilesSelected,
    handleRegenerateReport,
    handleLoadDemo,
    clearNotifications
  } = useAppLogic();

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
                <>
                  <DemoMode onLoadDemo={handleLoadDemo} />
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
                </>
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
                    onRegenerateReport={handleRegenerateReport}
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
          onClearAll={clearNotifications}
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
