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

export function formatDocument(
  rawResponse: Record<string, any>
): NormalizedDocument {
  const structuredData = extractStructuredData(rawResponse);
  const docType = detectDocumentType(structuredData);

  switch (docType) {
    case "AADHAAR":
      return formatAadhaar(structuredData);
    case "PAN":
      return formatPan(structuredData);
    case "DRIVING_LICENSE":
      return formatDrivingLicense(structuredData);
    case "MARKSHEET":
      return formatMarksheet(structuredData);
    default:
      return {
        document_type: "UNKNOWN",
        fields: structuredData,
      };
  }
}
