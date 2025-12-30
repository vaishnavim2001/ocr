// Pulse API Service for OCR Document Processing
// Base URL: https://dev.api.runpulse.com
// Authentication: x-api-key header

const PULSE_API_BASE = 'https://dev.api.runpulse.com';
const PULSE_API_KEY = 'acdTRKvU5c7vvXsyOMw3u4t0UMDWx27hOteziddf9Wc';

export interface PulseExtractResponse {
  markdown?: string;
  content?: string;
  html?: string;
  job_id?: string;
  page_count?: number;
  warnings?: string[];
  metadata?: Record<string, unknown>;
  schema_data?: Record<string, unknown>;
  structured_output?: Record<string, unknown>;
  bounding_boxes?: {
    Title?: unknown[];
    Paragraphs?: unknown[];
    Tables?: unknown[];
    Images?: unknown[];
    markdown_with_ids?: string;
  };
  extraction_url?: string;
  'plan-info'?: {
    pages_used?: number;
    tier?: string;
    note?: string;
  };
  // Large document response
  is_url?: boolean;
  url?: string;
  // Error response
  error?: string;
  message?: string;
}

export interface ProcessedDocument {
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
  processingTime: number;
  status: 'success' | 'error' | 'processing';
  jobId?: string;
  pageCount?: number;
  extractedContent?: string;
  htmlContent?: string;
  metadata?: Record<string, unknown>;
  structuredData?: Record<string, unknown>;
  warnings?: string[];
  extractionUrl?: string;
  planInfo?: {
    pagesUsed?: number;
    tier?: string;
    note?: string;
  };
  boundingBoxes?: Record<string, unknown>;
  rawResponse?: PulseExtractResponse;
  error?: string;
}

/**
 * Extract content from a document using Pulse API
 * Supports PDF, images (PNG, JPG, JPEG, WEBP, GIF, TIFF), Word (DOC, DOCX), and more
 */
export async function extractDocument(file: File): Promise<ProcessedDocument> {
  const startTime = Date.now();
  
  const formData = new FormData();
  formData.append('file', file);
  
  try {
    const response = await fetch(`${PULSE_API_BASE}/extract`, {
      method: 'POST',
      headers: {
        'x-api-key': PULSE_API_KEY,
      },
      body: formData,
    });

    const processingTime = Date.now() - startTime;

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        fileName: file.name,
        fileType: file.type || getFileExtension(file.name),
        fileSize: file.size,
        uploadedAt: new Date().toISOString(),
        processingTime,
        status: 'error',
        error: errorData.message || errorData.error || `HTTP Error: ${response.status} ${response.statusText}`,
        rawResponse: errorData,
      };
    }

    const data: PulseExtractResponse = await response.json();

    // Handle large document response (70+ pages)
    if (data.is_url && data.url) {
      const s3Response = await fetch(data.url);
      const s3Data: PulseExtractResponse = await s3Response.json();
      
      return {
        fileName: file.name,
        fileType: file.type || getFileExtension(file.name),
        fileSize: file.size,
        uploadedAt: new Date().toISOString(),
        processingTime: Date.now() - startTime,
        status: 'success',
        jobId: s3Data.job_id,
        pageCount: s3Data.page_count,
        extractedContent: s3Data.markdown || s3Data.content,
        htmlContent: s3Data.html,
        metadata: s3Data.metadata,
        structuredData: s3Data.structured_output || s3Data.schema_data,
        warnings: s3Data.warnings,
        extractionUrl: s3Data.extraction_url,
        planInfo: s3Data['plan-info'] ? {
          pagesUsed: s3Data['plan-info'].pages_used,
          tier: s3Data['plan-info'].tier,
          note: s3Data['plan-info'].note,
        } : undefined,
        boundingBoxes: s3Data.bounding_boxes,
        rawResponse: { ...data, ...s3Data },
      };
    }

    return {
      fileName: file.name,
      fileType: file.type || getFileExtension(file.name),
      fileSize: file.size,
      uploadedAt: new Date().toISOString(),
      processingTime,
      status: 'success',
      jobId: data.job_id,
      pageCount: data.page_count,
      extractedContent: data.markdown || data.content,
      htmlContent: data.html,
      metadata: data.metadata,
      structuredData: data.structured_output || data.schema_data,
      warnings: data.warnings,
      extractionUrl: data.extraction_url,
      planInfo: data['plan-info'] ? {
        pagesUsed: data['plan-info'].pages_used,
        tier: data['plan-info'].tier,
        note: data['plan-info'].note,
      } : undefined,
      boundingBoxes: data.bounding_boxes,
      rawResponse: data,
    };
  } catch (error) {
    const processingTime = Date.now() - startTime;
    return {
      fileName: file.name,
      fileType: file.type || getFileExtension(file.name),
      fileSize: file.size,
      uploadedAt: new Date().toISOString(),
      processingTime,
      status: 'error',
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

/**
 * Get file extension from filename
 */
function getFileExtension(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase();
  const mimeTypes: Record<string, string> = {
    pdf: 'application/pdf',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    gif: 'image/gif',
    webp: 'image/webp',
    tiff: 'image/tiff',
    tif: 'image/tiff',
  };
  return mimeTypes[ext || ''] || `application/${ext}`;
}

/**
 * Supported file types for Pulse API
 */
export const SUPPORTED_FILE_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/gif',
  'image/webp',
  'image/tiff',
];

export const SUPPORTED_EXTENSIONS = [
  '.pdf',
  '.doc',
  '.docx',
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.tiff',
  '.tif',
];

/**
 * Format file size in human-readable format
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Validate if file type is supported
 */
export function isFileTypeSupported(file: File): boolean {
  const ext = '.' + file.name.split('.').pop()?.toLowerCase();
  return SUPPORTED_EXTENSIONS.includes(ext) || SUPPORTED_FILE_TYPES.includes(file.type);
}
