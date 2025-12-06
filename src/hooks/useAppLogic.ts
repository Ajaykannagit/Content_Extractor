import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { useProcessingJob } from './useProcessingJob';
import { getUserJobs, getReportsForJob, getProcessingJob } from '../services/firebaseService';
import type { ProcessingJob, GeneratedReport, Notification } from '../types';

export function useAppLogic() {
    // const { user, loading: authLoading, signIn, signUp, signOut } = useAuth();
    // Hardcoded guest user to bypass authentication
    const user = {
        uid: 'guest-user-123',
        email: 'guest@future.ai',
        displayName: 'Future Guest',
        photoURL: null,
        emailVerified: true,
        isAnonymous: true,
        metadata: {},
        providerData: [],
        refreshToken: '',
        tenantId: null,
        delete: async () => { },
        getIdToken: async () => '',
        getIdTokenResult: async () => ({} as any),
        reload: async () => { },
        toJSON: () => ({}),
        phoneNumber: null,
        providerId: 'firebase'
    } as any;

    const authLoading = false;
    const signIn = async () => { };
    const signUp = async () => { };
    const signOut = async () => { window.location.reload(); };

    const { currentJob, isProcessing, startProcessing, regenerateReport } = useProcessingJob(user?.uid);

    const [jobs, setJobs] = useState<ProcessingJob[]>([]);
    const [selectedReport, setSelectedReport] = useState<GeneratedReport | null>(null);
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
    }, [user, addNotification]);

    useEffect(() => {
        if (!user) return;
        loadJobs();
    }, [user, loadJobs]);

    const handleSelectJob = useCallback(async (jobId: string) => {
        setLoadingReport(true);
        setSelectedReport(null);
        try {
            // Load the job to set as currentJob if needed
            const job = await getProcessingJob(jobId);
            if (job) {
                // Update current job state via the hook if possible, or store locally
                // For now, we'll use the job data directly when needed
            }

            const reports = await getReportsForJob(jobId);

            if (reports && reports.length > 0) {
                // Get the most recent report
                const latestReport = reports.sort((a, b) => {
                    const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
                    const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
                    return timeB - timeA;
                })[0];
                setSelectedReport(latestReport);
            } else {
                // Create a placeholder report if none exists
                setSelectedReport({
                    id: `report-${jobId}`,
                    job_id: jobId,
                    executive_summary: "No report available yet. Please wait for processing to complete or regenerate the report.",
                    created_at: new Date().toISOString(),
                    report_tone: "executive",
                    key_insights: [],
                    highlights: [],
                    contradictions: [],
                    trends_patterns: [],
                    recommendations: []
                });
            }
            setLoadingReport(false);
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
        if (!selectedReport) return;
        const jobId = selectedReport.job_id;
        await regenerateReport(jobId, tone);
        await handleSelectJob(jobId);
    };

    const handleLoadDemo = useCallback(() => {
        const demoReport: GeneratedReport = {
            id: 'demo-report-001',
            job_id: 'demo-job-001',
            report_tone: 'executive',
            executive_summary: `This is a sample AI-generated analysis report demonstrating the capabilities of A.M.A. (AI Media Analysis). The system processes uploaded files, extracts key information, identifies patterns, and generates comprehensive reports in multiple formats.

This demo report showcases how A.M.A. analyzes media content to provide actionable insights, highlight important findings, and offer strategic recommendations.`,
            key_insights: [
                'AI-powered analysis reveals 15 key themes across uploaded documents',
                'Data indicates a 23% increase in positive sentiment compared to previous analysis',
                'Three major contradictions identified between source documents',
                'Temporal patterns show peak activity during Q3 periods',
                'Geographic analysis reveals concentration in North American markets'
            ],
            highlights: [
                'Strong alignment between strategic goals and execution metrics',
                'Emerging technology trends identified as primary growth drivers',
                'Customer satisfaction scores exceeding industry benchmarks',
                'Operational efficiency improvements in critical workflows'
            ],
            contradictions: [
                {
                    description: 'Financial projections show variance between Q2 and Q3 reports, with Q2 indicating 15% growth while Q3 suggests 8% decline.',
                    sources: ['Q2_Financial_Report.pdf', 'Q3_Financial_Report.pdf']
                },
                {
                    description: 'Team size metrics conflict: HR documents show 150 employees while operations reports indicate 165 active staff.',
                    sources: ['HR_Staffing_Report.docx', 'Operations_Dashboard.pdf']
                }
            ],
            trends_patterns: [
                {
                    title: 'Quarterly Performance Patterns',
                    description: 'Analysis shows consistent performance peaks in Q3 across multiple years, suggesting seasonal business cycles. This pattern appears in 87% of analyzed documents.'
                },
                {
                    title: 'Technology Adoption Curve',
                    description: 'Rapid acceleration in AI/ML technology mentions, with 340% increase in references compared to baseline. This trend correlates with increased productivity metrics.'
                },
                {
                    title: 'Market Expansion Timeline',
                    description: 'Geographic expansion follows a predictable pattern: initial research phase (3 months), pilot program (6 months), full deployment (12 months).'
                }
            ],
            recommendations: [
                'Implement quarterly review process to reconcile financial discrepancies between departments',
                'Conduct comprehensive HR audit to resolve staffing count discrepancies',
                'Leverage Q3 performance patterns for strategic planning and resource allocation',
                'Accelerate AI/ML technology adoption based on positive correlation with productivity',
                'Develop standardized reporting templates to reduce contradictions in future analyses',
                'Establish real-time dashboard for cross-departmental metric alignment'
            ],
            created_at: new Date().toISOString()
        };

        setSelectedReport(demoReport);
        addNotification('info', 'Demo report loaded! Explore all features.');
    }, [addNotification]);

    const clearNotifications = useCallback(() => {
        setNotifications([]);
    }, []);

    return {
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
    };
}
