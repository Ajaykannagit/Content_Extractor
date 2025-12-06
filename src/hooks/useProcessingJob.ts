import { useState, useCallback } from 'react';
import { saveProcessingJob, updateProcessingJob, saveReport, getReportsForJob, saveFile } from '../services/firebaseService';
import { storage } from '../lib/firebase';
import { ref, uploadBytes } from 'firebase/storage';
import type { ProcessingJob, GeneratedReport, ReportTone } from '../types';

export function useProcessingJob(userId?: string) {
  const [currentJob, setCurrentJob] = useState<ProcessingJob | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createJob = useCallback(async (userId: string, fileCount: number): Promise<string> => {
    const newJob: ProcessingJob = {
      id: `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      user_id: userId,
      status: 'pending',
      progress_percentage: 0,
      current_stage: 'Initializing...',
      total_files: fileCount,
      processed_files: 0,
      created_at: new Date().toISOString()
    };

    await saveProcessingJob(newJob);
    setCurrentJob(newJob);
    return newJob.id;
  }, []);

  const updateJobProgress = useCallback(async (jobId: string, progress: number, stage: string, processedFiles?: number) => {
    const updates: Partial<ProcessingJob> = {
      progress_percentage: progress,
      current_stage: stage
    };

    if (processedFiles !== undefined) {
      updates.processed_files = processedFiles;
    }

    if (progress === 100) {
      updates.status = 'completed';
      updates.completed_at = new Date().toISOString();
    }

    await updateProcessingJob(jobId, updates);
    
    // Update local state
    setCurrentJob(prev => prev ? { ...prev, ...updates } : null);
  }, []);

  const startProcessing = useCallback(async (files: File[]) => {
    if (!userId) {
      throw new Error('User ID is required to start processing');
    }

    setIsProcessing(true);
    setError(null);

    try {
      // Create a new job
      const jobId = await createJob(userId, files.length);
      
      // Update job to processing
      await updateJobProgress(jobId, 5, 'Uploading files...', 0);
      setCurrentJob(prev => prev ? { ...prev, status: 'processing' } : null);

      // Upload files to Firebase Storage
      const uploadedFileRefs = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const fileRef = ref(storage, `jobs/${jobId}/${file.name}`);
        await uploadBytes(fileRef, file);
        
        uploadedFileRefs.push({
          id: `file_${Date.now()}_${i}`,
          job_id: jobId,
          original_filename: file.name,
          file_type: file.type || file.name.split('.').pop() || 'unknown',
          file_size: file.size,
          storage_path: `jobs/${jobId}/${file.name}`,
          status: 'extracted' as const,
          created_at: new Date().toISOString()
        });

        await updateJobProgress(
          jobId,
          5 + (i * 15) / files.length,
          `Uploaded ${file.name}...`,
          i + 1
        );
      }

      // Save file metadata
      for (const fileData of uploadedFileRefs) {
        await saveFile(fileData);
      }

      // Simulate processing stages
      await updateJobProgress(jobId, 20, 'Extracting text from files...', files.length);
      await new Promise(resolve => setTimeout(resolve, 1000));

      await updateJobProgress(jobId, 40, 'Analyzing content...', files.length);
      await new Promise(resolve => setTimeout(resolve, 1500));

      await updateJobProgress(jobId, 60, 'Identifying entities and patterns...', files.length);
      await new Promise(resolve => setTimeout(resolve, 1500));

      await updateJobProgress(jobId, 80, 'Generating insights...', files.length);
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Generate a sample report
      const report: GeneratedReport = {
        id: `report_${jobId}_${Date.now()}`,
        job_id: jobId,
        report_tone: 'executive',
        executive_summary: `Analysis completed for ${files.length} file(s). Key findings and insights have been extracted from the uploaded documents.`,
        key_insights: [
          `Processed ${files.length} file(s) successfully`,
          'Content analysis completed',
          'Entities and patterns identified'
        ],
        highlights: [
          'All files processed successfully',
          'Analysis ready for review'
        ],
        contradictions: [],
        trends_patterns: [],
        recommendations: [
          'Review the generated insights',
          'Regenerate report with different tone if needed'
        ],
        created_at: new Date().toISOString()
      };

      await saveReport(report);
      
      // Complete the job
      await updateJobProgress(jobId, 100, 'Analysis complete!', files.length);
      
    } catch (err) {
      console.error('Error processing files:', err);
      setError(err instanceof Error ? err.message : 'Failed to process files');
      if (currentJob) {
        await updateProcessingJob(currentJob.id, { 
          status: 'failed', 
          error_message: err instanceof Error ? err.message : 'Failed to process files'
        });
        setCurrentJob(prev => prev ? { ...prev, status: 'failed', error_message: err instanceof Error ? err.message : 'Failed to process files' } : null);
      }
      throw err;
    } finally {
      setIsProcessing(false);
    }
  }, [userId, createJob, updateJobProgress, currentJob]);

  const regenerateReport = useCallback(async (jobId: string, tone: ReportTone) => {
    setIsProcessing(true);
    setError(null);

    try {
      await updateJobProgress(jobId, 50, `Generating ${tone} report...`, undefined);

      // Simulate report regeneration
      await new Promise(resolve => setTimeout(resolve, 2000));

      const reports = await getReportsForJob(jobId);
      const latestReport = reports[0];

      if (latestReport) {
        const newReport: GeneratedReport = {
          ...latestReport,
          id: `report_${jobId}_${Date.now()}`,
          report_tone: tone,
          executive_summary: `This is a ${tone} style report regenerated for job ${jobId}. The analysis has been reformatted to match the requested tone.`,
          created_at: new Date().toISOString()
        };

        await saveReport(newReport);
      }

      await updateJobProgress(jobId, 100, 'Report regenerated!', undefined);
      
    } catch (err) {
      console.error('Error regenerating report:', err);
      setError(err instanceof Error ? err.message : 'Failed to regenerate report');
      throw err;
    } finally {
      setIsProcessing(false);
    }
  }, [updateJobProgress]);

  return {
    currentJob,
    isProcessing,
    error,
    startProcessing,
    regenerateReport
  };
}
