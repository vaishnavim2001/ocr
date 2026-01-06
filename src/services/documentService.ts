import { extractDocument } from "./pulseApi";
import { formatDocument, NormalizedDocument } from "@/lib/documentFormatter";

export async function processDocument(file: File): Promise<NormalizedDocument> {
  const processed = await extractDocument(file);

  if (processed.status !== "success") {
    throw new Error(processed.error || "Document processing failed");
  }

  const rawData = processed.structuredData ?? processed.metadata ?? {};

  return formatDocument(rawData);
}
