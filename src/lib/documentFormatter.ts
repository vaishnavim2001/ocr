/* eslint-disable @typescript-eslint/no-explicit-any */
export type DocumentType =
  | "AADHAAR"
  | "PAN"
  | "DRIVING_LICENSE"
  | "MARKSHEET"
  | "UNKNOWN";

export interface NormalizedDocument {
  document_type: string;
  issuer?: string;
  fields: Record<string, unknown>;
  confidence?: number;
  field_confidence?: Record<string, number>;
}

function formatAadhaar(raw: any): NormalizedDocument {
  let yearOfBirth = null;

  if (raw.year_of_birth || raw.yob) {
    yearOfBirth = raw.year_of_birth || raw.yob;
  } else if (raw.date_of_birth || raw.dob) {
    const dateStr = raw.date_of_birth || raw.dob;
    const yearMatch = dateStr.toString().match(/(\d{4})/);
    if (yearMatch) {
      yearOfBirth = yearMatch[1];
    }
  }

  let aadhaarNumber =
    raw.aadhaar_number ||
    raw.aadhar_number ||
    raw.uid ||
    raw.aadhaar_no ||
    raw.aadhaar ||
    null;

  if (aadhaarNumber) {
    const digitsOnly = aadhaarNumber.toString().replace(/\D/g, "");
    if (digitsOnly.length === 12) {
      aadhaarNumber = `${digitsOnly.slice(0, 4)} ${digitsOnly.slice(
        4,
        8
      )} ${digitsOnly.slice(8, 12)}`;
    } else {
      aadhaarNumber = digitsOnly || null;
    }
  }

  return {
    document_type: "AADHAAR",
    fields: {
      name: raw.name || raw.full_name || null,
      year_of_birth: yearOfBirth,
      gender: raw.gender || raw.sex || null,
      aadhaar_number: aadhaarNumber,
    },
  };
}

function formatPan(raw: any): NormalizedDocument {
  return {
    document_type: "PAN",
    issuer: "Income Tax Department",
    fields: {
      pan_number: raw.pan_number || raw.pan || raw.pan_no || null,
      full_name: raw.full_name || raw.name || null,
      father_name: raw.father_name || raw.father || null,
      date_of_birth: raw.date_of_birth || raw.dob || null,
    },
  };
}

function formatMarksheet(raw: any): NormalizedDocument {
  return {
    document_type: "MARKSHEET",
    fields: {
      university: raw.university || null,
      location: raw.location || null,
      exam_name: raw.exam_name || null,
      exam_session: raw.exam_session || null,
      semester: Number(raw.semester) || null,
      university_seat_number: raw.university_seat_number || raw.usn || null,
      student_name: raw.student_name || null,
      subjects: raw.subjects ?? [],
      result_status: raw.result_status || null,
      announced_date: raw.announced_date || null,
    },
  };
}

export function formatDrivingLicense(raw: any): NormalizedDocument {
  return {
    document_type: "DRIVING_LICENSE",
    issuer: "RTO India",
    fields: {
      license_number:
        raw.license_number ||
        raw.dl_number ||
        raw.driving_license_number ||
        null,
      full_name:
        raw.full_name ||
        raw.name ||
        [raw.first_name, raw.last_name].filter(Boolean).join(" ") ||
        null,
      date_of_birth: raw.date_of_birth || raw.dob || null,
      issue_date: raw.issue_date || raw.issued_on || null,
      expiry_date: raw.expiry_date || raw.valid_till || raw.valid_upto || null,
      vehicle_categories:
        raw.vehicle_categories || raw.class_of_vehicle || raw.cov || [],
      address:
        raw.address || raw.permanent_address || raw.present_address || null,
    },
  };
}

function detectDocumentType(raw: Record<string, any>): DocumentType {
  if (!raw || Object.keys(raw).length === 0) return "UNKNOWN";

  const typeStr = (raw.doc_type || raw.document_type || "")
    .toString()
    .toLowerCase();

  if (
    typeStr.includes("aadhaar") ||
    typeStr.includes("aadhar") ||
    raw.aadhaar_number ||
    raw.aadhar_number ||
    raw.uid
  )
    return "AADHAAR";

  if (typeStr.includes("pan") || raw.pan_number || raw.pan) return "PAN";

  if (typeStr.includes("driving") || raw.license_number || raw.dl_number)
    return "DRIVING_LICENSE";

  if (typeStr.includes("marksheet") || raw.subjects || raw.usn)
    return "MARKSHEET";

  return "UNKNOWN";
}

function extractStructuredData(rawResponse: any): Record<string, any> {
  if (rawResponse?.fields?.structured_data) {
    return rawResponse.fields.structured_data;
  }

  if (rawResponse?.structured_data) {
    return rawResponse.structured_data;
  }

  return rawResponse || {};
}

function calculateAverageConfidence(rawResponse: any): number | undefined {
  if (rawResponse?.structured_data?.overall_confidence) {
    const confidence = rawResponse.structured_data.overall_confidence;

    return Math.round(confidence * 1000) / 1000;
  }

  if (rawResponse?.structured_data?.confidence_scores) {
    const scores = Object.values(rawResponse.structured_data.confidence_scores)
      .filter((score): score is number => typeof score === "number")
      .filter((score) => score > 0);

    if (scores.length > 0) {
      const average =
        scores.reduce((sum, score) => sum + score, 0) / scores.length;

      return Math.round(average * 1000) / 1000;
    }
  }

  const confidenceScores: number[] = [];

  const extractFromArray = (arr: any[]) => {
    arr.forEach((item: any) => {
      if (typeof item.average_word_confidence === "number") {
        confidenceScores.push(item.average_word_confidence);
      }
    });
  };

  if (Array.isArray(rawResponse?.Text)) extractFromArray(rawResponse.Text);
  if (Array.isArray(rawResponse?.Title)) extractFromArray(rawResponse.Title);
  if (Array.isArray(rawResponse?.Header)) extractFromArray(rawResponse.Header);
  if (Array.isArray(rawResponse?.Footer)) extractFromArray(rawResponse.Footer);

  if (confidenceScores.length > 0) {
    const average =
      confidenceScores.reduce((sum, score) => sum + score, 0) /
      confidenceScores.length;

    return Math.round(average * 1000) / 1000;
  }

  return undefined;
}

function extractConfidenceScores(
  rawResponse: any
): Record<string, number> | undefined {
  const scores = rawResponse?.structured_data?.confidence_scores;

  if (scores && typeof scores === "object") {
    const confidenceScores: Record<string, number> = {};
    Object.entries(scores).forEach(([key, value]) => {
      if (typeof value === "number" && value > 0) {
        confidenceScores[key] = Math.round(value * 1000) / 1000;
      }
    });
    return confidenceScores;
  }

  return undefined;
}

export function formatDocument(
  rawResponse: Record<string, any>
): NormalizedDocument {
  const structuredData = extractStructuredData(rawResponse);
  const confidence = calculateAverageConfidence(rawResponse);
  const field_confidence = extractConfidenceScores(rawResponse);
  const docType = detectDocumentType(structuredData);

  let formatted: NormalizedDocument;

  switch (docType) {
    case "AADHAAR":
      formatted = formatAadhaar(structuredData);
      break;
    case "PAN":
      formatted = formatPan(structuredData);
      break;
    case "DRIVING_LICENSE":
      formatted = formatDrivingLicense(structuredData);
      break;
    case "MARKSHEET":
      formatted = formatMarksheet(structuredData);
      break;
    default:
      formatted = {
        document_type: "UNKNOWN",
        fields: structuredData,
      };
  }

  return {
    ...formatted,
    confidence,
    field_confidence,
  };
}
