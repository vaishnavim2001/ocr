// Pulse API Service for OCR Document Processing
// Uses Edge Function to proxy requests (bypasses CORS)

import { supabase } from "@/integrations/supabase/client";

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
  "plan-info"?: {
    pages_used?: number;
    tier?: string;
    note?: string;
  };
  is_url?: boolean;
  url?: string;
  error?: string;
  message?: string;
  details?: string;
}

export interface ProcessedDocument {
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
  processingTime: number;
  status: "success" | "error" | "processing";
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
 * Extract content from a document using Pulse API via Edge Function
 */
export async function extractDocument(file: File): Promise<ProcessedDocument> {
  const startTime = Date.now();

  const formData = new FormData();
  formData.append("file", file);

  try {
    // Call the edge function
    const { data, error } = await supabase.functions.invoke("pulse-extract", {
      body: formData,
    });

    const processingTime = Date.now() - startTime;

    if (error) {
      console.error("Edge function error:", error);
      return {
        fileName: file.name,
        fileType: file.type || getFileExtension(file.name),
        fileSize: file.size,
        uploadedAt: new Date().toISOString(),
        processingTime,
        status: "error",
        error: error.message || "Failed to process document",
      };
    }

    const responseData = data as PulseExtractResponse;

    if (responseData.error) {
      return {
        fileName: file.name,
        fileType: file.type || getFileExtension(file.name),
        fileSize: file.size,
        uploadedAt: new Date().toISOString(),
        processingTime,
        status: "error",
        error:
          responseData.error +
          (responseData.details ? `: ${responseData.details}` : ""),
        rawResponse: responseData,
      };
    }

    return {
      fileName: file.name,
      fileType: file.type || getFileExtension(file.name),
      fileSize: file.size,
      uploadedAt: new Date().toISOString(),
      processingTime,
      status: "success",
      jobId: responseData.job_id,
      pageCount: responseData.page_count,
      extractedContent: responseData.markdown || responseData.content,
      htmlContent: responseData.html,
      metadata: responseData.metadata,
      structuredData:
        responseData.structured_output || responseData.schema_data,
      warnings: responseData.warnings,
      extractionUrl: responseData.extraction_url,
      planInfo: responseData["plan-info"]
        ? {
            pagesUsed: responseData["plan-info"].pages_used,
            tier: responseData["plan-info"].tier,
            note: responseData["plan-info"].note,
          }
        : undefined,
      boundingBoxes: responseData.bounding_boxes,
      rawResponse: responseData,
    };
  } catch (error) {
    const processingTime = Date.now() - startTime;
    console.error("Extract document error:", error);
    return {
      fileName: file.name,
      fileType: file.type || getFileExtension(file.name),
      fileSize: file.size,
      uploadedAt: new Date().toISOString(),
      processingTime,
      status: "error",
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
}

function getFileExtension(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase();
  const mimeTypes: Record<string, string> = {
    pdf: "application/pdf",
    doc: "application/msword",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif",
    webp: "image/webp",
    tiff: "image/tiff",
    tif: "image/tiff",
  };
  return mimeTypes[ext || ""] || `application/${ext}`;
}

export const SUPPORTED_FILE_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/gif",
  "image/webp",
  "image/tiff",
];

export const SUPPORTED_EXTENSIONS = [
  ".pdf",
  ".doc",
  ".docx",
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".tiff",
  ".tif",
];

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

export function isFileTypeSupported(file: File): boolean {
  const ext = "." + file.name.split(".").pop()?.toLowerCase();
  return (
    SUPPORTED_EXTENSIONS.includes(ext) ||
    SUPPORTED_FILE_TYPES.includes(file.type)
  );
}
