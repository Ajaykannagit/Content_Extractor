export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed';
export type FileStatus = 'pending' | 'extracting' | 'extracted' | 'failed';
export type EntityType = 'person' | 'organization' | 'location' | 'date' | 'fact' | 'number' | 'other';
export type InsightType = 'key_insight' | 'contradiction' | 'pattern' | 'trend' | 'theme';
export type ReportTone = 'executive' | 'research' | 'student' | 'bullet';

export interface Notification {
  id: string;
  message: string;
  type: 'info' | 'success' | 'error';
}

export interface ProcessingJob {
  id: string;
  user_id: string;
  status: JobStatus;
  progress_percentage: number;
  current_stage: string;
  total_files: number;
  processed_files: number;
  created_at: string;
  completed_at?: string;
  error_message?: string;
}

export interface UploadedFile {
  id: string;
  job_id: string;
  original_filename: string;
  file_type: string;
  file_size: number;
  storage_path: string;
  status: FileStatus;
  extracted_text?: string;
  extraction_method?: string;
  created_at: string;
}

export interface FileChunk {
  id: string;
  file_id: string;
  chunk_index: number;
  content: string;
  summary?: string;
  word_count: number;
  created_at: string;
}

export interface ExtractedEntity {
  id: string;
  job_id: string;
  file_id: string;
  entity_type: EntityType;
  entity_value: string;
  context?: string;
  confidence_score: number;
  created_at: string;
}

export interface AnalysisInsight {
  id: string;
  job_id: string;
  insight_type: InsightType;
  title: string;
  description: string;
  supporting_evidence: Array<{
    file_id: string;
    filename: string;
    quote: string;
  }>;
  relevance_score: number;
  created_at: string;
}

export interface GeneratedReport {
  id: string;
  job_id: string;
  report_tone: ReportTone;
  executive_summary: string;
  key_insights: string[];
  highlights: string[];
  contradictions: Array<{
    description: string;
    sources: string[];
  }>;
  trends_patterns: Array<{
    title: string;
    description: string;
  }>;
  recommendations: string[];
  full_text_appendix?: string;
  markdown_content?: string;
  created_at: string;
}
