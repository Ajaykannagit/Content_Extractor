import { useState, useEffect, useCallback } from 'react';
import { saveProcessingJob, updateProcessingJob, getProcessingJob } from '../services/firebaseService';
import type { ProcessingJob } from '../types';

export function useProcessingJob(jobId?: string) {
  const [job, setJob] = useState<ProcessingJob | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadJob = useCallback(async () => {
    if (!jobId) return;
    setLoading(true);
    setError(null);

    try {
      const jobData = await getProcessingJob(jobId);
      setJob(jobData);
    } catch (err) {
      setError('Failed to load job');
      console.error('Error loading job:', err);
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    if (jobId) {
      loadJob();
    }
  }, [jobId, loadJob]);

  

  const createJob = async (userId: string, fileCount: number): Promise<string> => {
    setLoading(true);
    setError(null);

    try {
      const newJob: ProcessingJob = {
        id: `job_${Date.now()}`,
        user_id: userId,
        status: 'pending',
        progress_percentage: 0,
        current_stage: 'Initializing...',
        total_files: fileCount,
        processed_files: 0,
        created_at: new Date().toISOString()
      };

      await saveProcessingJob(newJob);
      setJob(newJob);
      return newJob.id;
    } catch (err) {
      setError('Failed to create job');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateJob = async (updates: Partial<ProcessingJob>) => {
    if (!job) return;

    try {
      await updateProcessingJob(job.id, updates);
      setJob({ ...job, ...updates });
    } catch (err) {
      setError('Failed to update job');
      console.error('Error updating job:', err);
      throw err;
    }
  };

  const updateProgress = async (progress: number, stage: string, processedFiles?: number) => {
    if (!job) return;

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

    await updateJob(updates);
  };

  const processFiles = async (files: File[]) => {
    setLoading(true);
    setError(null);

    try {
      await updateProgress(10, 'Extracting text from files...', 0);
      
      // Simulate file processing
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        await updateProgress(
          10 + (i * 80) / files.length,
          `Processing ${file.name}...`,
          i + 1
        );
        
        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      await updateProgress(90, 'Generating insights...', files.length);
      await new Promise(resolve => setTimeout(resolve, 2000));

      await updateProgress(100, 'Analysis complete!', files.length);
    } catch (err) {
      setError('Failed to process files');
      if (job) {
        await updateJob({ 
          status: 'failed', 
          error_message: 'Failed to process files' 
        });
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    job,
    loading,
    error,
    createJob,
    updateJob,
    updateProgress,
    processFiles,
    loadJob
  };
}
