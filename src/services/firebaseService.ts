import { db } from '../lib/firebase';
import { collection, doc, setDoc, getDoc, getDocs, query, where, updateDoc, serverTimestamp, limit as fbLimit, orderBy } from 'firebase/firestore';
import type { ProcessingJob, UploadedFile, GeneratedReport } from '../types';

export async function saveProcessingJob(job: ProcessingJob): Promise<void> {
  try {
    const jobRef = doc(db, 'processing_jobs', job.id);
    await setDoc(jobRef, {
      ...job,
      created_at: serverTimestamp(),
      updated_at: serverTimestamp()
    });
  } catch (error) {
    console.error('Error saving processing job:', error);
    throw error;
  }
}

export async function getProcessingJob(jobId: string): Promise<ProcessingJob | null> {
  try {
    const jobRef = doc(db, 'processing_jobs', jobId);
    const jobDoc = await getDoc(jobRef);
    
    if (jobDoc.exists()) {
      return jobDoc.data() as ProcessingJob;
    }
    
    return null;
  } catch (error) {
    console.error('Error getting processing job:', error);
    throw error;
  }
}

export async function updateProcessingJob(jobId: string, updates: Partial<ProcessingJob>): Promise<void> {
  try {
    const jobRef = doc(db, 'processing_jobs', jobId);
    await updateDoc(jobRef, {
      ...updates,
      updated_at: serverTimestamp()
    });
  } catch (error) {
    console.error('Error updating processing job:', error);
    throw error;
  }
}

export async function saveFile(file: UploadedFile): Promise<void> {
  try {
    const fileRef = doc(db, 'processing_files', file.id);
    await setDoc(fileRef, {
      ...file,
      created_at: serverTimestamp()
    });
  } catch (error) {
    console.error('Error saving file:', error);
    throw error;
  }
}

export async function getFilesForJob(jobId: string): Promise<UploadedFile[]> {
  try {
    const filesQuery = query(collection(db, 'processing_files'), where('job_id', '==', jobId));
    const filesSnapshot = await getDocs(filesQuery);
    
    return filesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as UploadedFile[];
  } catch (error) {
    console.error('Error getting files for job:', error);
    throw error;
  }
}

export async function saveFileChunks(fileId: string, chunks: Array<{content: string; summary: string}>): Promise<void> {
  try {
    for (let i = 0; i < chunks.length; i++) {
      const chunkRef = doc(db, 'file_chunks', `${fileId}_chunk_${i}`);
      await setDoc(chunkRef, {
        file_id: fileId,
        chunk_index: i,
        content: chunks[i].content,
        summary: chunks[i].summary,
        created_at: serverTimestamp()
      });
    }
  } catch (error) {
    console.error('Error saving file chunks:', error);
    throw error;
  }
}

export async function getFileChunks(fileId: string): Promise<Array<{content: string; summary: string; chunk_index: number}>> {
  try {
    const chunksQuery = query(collection(db, 'file_chunks'), where('file_id', '==', fileId));
    const chunksSnapshot = await getDocs(chunksQuery);
    
    const chunks = chunksSnapshot.docs.map(doc => ({
      content: doc.data().content,
      summary: doc.data().summary,
      chunk_index: doc.data().chunk_index
    }));
    
    // Sort by chunk index
    return chunks.sort((a, b) => a.chunk_index - b.chunk_index);
  } catch (error) {
    console.error('Error getting file chunks:', error);
    throw error;
  }
}

export async function saveReport(report: GeneratedReport): Promise<void> {
  try {
    const reportRef = doc(db, 'reports', `${report.job_id}_${Date.now()}`);
    await setDoc(reportRef, {
      ...report,
      created_at: serverTimestamp()
    });
  } catch (error) {
    console.error('Error saving report:', error);
    throw error;
  }
}

export async function getReportsForJob(jobId: string): Promise<GeneratedReport[]> {
  try {
    const reportsQuery = query(collection(db, 'reports'), where('job_id', '==', jobId));
    const reportsSnapshot = await getDocs(reportsQuery);
    
    return reportsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as GeneratedReport[];
  } catch (error) {
    console.error('Error getting reports for job:', error);
    throw error;
  }
}

// Additional user profile helpers used by UI
export async function updateUserProfile(uid: string, updates: Record<string, any>): Promise<void> {
  try {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      ...updates,
      updated_at: serverTimestamp()
    });
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
}

export async function getUserJobs(userId: string, count: number = 10): Promise<ProcessingJob[]> {
  try {
    const jobsQuery = query(
      collection(db, 'processing_jobs'),
      where('user_id', '==', userId),
      orderBy('created_at', 'desc'),
      fbLimit(count)
    );
    const jobsSnapshot = await getDocs(jobsQuery);
    return jobsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as ProcessingJob[];
  } catch (error) {
    console.error('Error getting user jobs:', error);
    throw error;
  }
}