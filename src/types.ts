export type AppId =
  | 'launcher'
  | 'registration'
  | 'clinical'
  | 'laboratory'
  | 'pharmacy'
  | 'inpatient'
  | 'appointments'
  | 'billing'
  | 'radiology'
  | 'reports'
  | 'uploads'
  | 'coder';

export type CodingStatus = 'Uncoded' | 'In Progress' | 'Coded' | 'Query Sent';

export interface CodingDiagnosisEntry {
  id: string;
  code: string;
  title: string;
  type: 'Principal' | 'Secondary';
  poa: 'Y' | 'N' | 'Exempt'; // Present On Admission
  snomedId?: string;
  chapter: string;
}

export interface CodingProcedureEntry {
  id: string;
  code: string;
  title: string;
  date: string;
  clinician: string;
}

export interface PhysicianQuery {
  id: string;
  doctorName: string;
  queryText: string;
  date: string;
  status: 'Open' | 'Answered';
  response?: string;
}

export interface CodingRecord {
  id: string;
  patientId: string;
  patientName: string;
  gender: Gender;
  age: number;
  visitType: 'OPD' | 'IPD' | 'Emergency';
  encounterDate: string;
  attendingDoctor: string;
  wardName?: string;
  chiefComplaint: string;
  clinicalSummary: string;
  dischargeSummary?: string;
  status: CodingStatus;
  assignedCoder: string;
  codedDate?: string;
  drgGroup?: string;
  drgWeight?: number;
  diagnoses: CodingDiagnosisEntry[];
  procedures: CodingProcedureEntry[];
  queries: PhysicianQuery[];
}

export interface ICD10CodeItem {
  code: string;
  description: string;
  chapter: string;
  category: string;
  snomedEquivalent?: string;
  includesNotes?: string;
}

export type DocumentCategory =
  | 'Clinical Note / Referral'
  | 'Lab / Pathology Report'
  | 'Radiology / Imaging'
  | 'Surgical Consent Form'
  | 'Insurance / ID Card'
  | 'Discharge Summary'
  | 'Prescription / Slip'
  | 'Other Medical Document';

export interface PatientDocument {
  id: string;
  patientId: string;
  patientName: string;
  title: string;
  category: DocumentCategory;
  fileType: string;
  fileName: string;
  fileSize: string;
  fileUrl: string;
  uploadedDate: string;
  uploadedBy: string;
  notes?: string;
  tags?: string[];
}

export type Gender = 'Female' | 'Male' | 'Other';

export interface Vitals {
  date: string;
  temperature: number; // °C
  pulse: number; // bpm
  respiratoryRate: number; // bpm
  bloodPressureSystolic: number; // mmHg
  bloodPressureDiastolic: number; // mmHg
  oxygenSaturation: number; // %
  weight: number; // kg
  height: number; // cm
  bmi?: number;
}

export interface Diagnosis {
  id: string;
  code: string; // e.g. ICD-10 J20.9
  name: string;
  status: 'Presumed' | 'Confirmed';
  date: string;
  physician: string;
  diagnosisName?: string;
  certainty?: string;
  recordedDate?: string;
  recordedBy?: string;
}

export interface Encounter {
  id: string;
  patientId: string;
  patientName: string;
  encounterType: 'OPD' | 'IPD' | 'Emergency';
  department: string;
  location?: string;
  provider: string;
  encounterDate: string;
  chiefComplaint?: string;
  historyOfPresentIllness?: string;
  physicalExam?: string;
  clinicalNotes?: string;
  diagnosis?: string;
}

export interface Medication {
  id: string;
  drugName: string;
  dose: string;
  route: 'Oral' | 'IV' | 'IM' | 'Topical' | 'Inhalation';
  frequency: string; // e.g. "TDS (Thrice daily)", "BD (Twice daily)", "OD (Once daily)", "PRN"
  duration: string; // e.g. "5 days", "14 days"
  instructions: string;
  prescribedDate: string;
  prescribedBy: string;
  dispensedStatus: 'Pending' | 'Dispensed' | 'Partial';
  dispensedDate?: string;
  dispensedBy?: string;
}

export interface LabOrder {
  id: string;
  patientId: string;
  patientName: string;
  testName: string;
  category: 'Hematology' | 'Biochemistry' | 'Microbiology' | 'Serology' | 'Urinalysis';
  orderedDate: string;
  orderedBy: string;
  sampleStatus: 'Sample Needed' | 'Sample Collected' | 'In Analysis' | 'Completed';
  sampleType: 'Whole Blood' | 'Serum' | 'Urine' | 'Sputum' | 'Swab';
  result?: string;
  unit?: string;
  referenceRange?: string;
  isAbnormal?: boolean;
  completedDate?: string;
  verifiedBy?: string;
}

export interface RadiologyOrder {
  id: string;
  patientId: string;
  patientName: string;
  modality: 'X-Ray' | 'Ultrasound' | 'CT Scan' | 'MRI';
  bodyPart: string;
  indication: string;
  orderedDate: string;
  orderedBy: string;
  status: 'Pending' | 'In Progress' | 'Reported';
  imageUrl?: string;
  findings?: string;
  impression?: string;
  reportedBy?: string;
  reportedDate?: string;
}

export interface Visit {
  id: string;
  type: 'OPD' | 'IPD' | 'Emergency';
  startDate: string;
  endDate?: string;
  department: string;
  attendingDoctor: string;
  status: 'Active' | 'Closed';
  chiefComplaint?: string;
  clinicalNotes?: string;
}

export interface Patient {
  id: string; // e.g. "GAN20401"
  nationalId?: string;
  givenName: string;
  familyName: string;
  gender: Gender;
  age: number;
  birthDate: string;
  phone: string;
  village: string;
  district: string;
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  bloodGroup: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-' | 'Unknown';
  allergies: string[];
  registeredDate: string;
  activeVisit?: Visit;
  pastVisitsCount: number;
  encounters?: Encounter[];
  vitalsHistory: Vitals[];
  diagnoses: Diagnosis[];
  medications: Medication[];
  labOrders: LabOrder[];
  radiologyOrders: RadiologyOrder[];
  documents?: PatientDocument[];
  assignedBed?: {
    wardId: string;
    wardName: string;
    bedNumber: string;
    admittedDate: string;
  };
}

export interface Bed {
  id: string;
  wardId: string;
  bedNumber: string;
  status: 'Occupied' | 'Available' | 'Cleaning' | 'Reserved';
  patientId?: string;
  patientName?: string;
  gender?: Gender;
  admittedDate?: string;
  diagnosis?: string;
  attendingPhysician?: string;
}

export interface Ward {
  id: string;
  name: string;
  type: 'General Male' | 'General Female' | 'Pediatrics' | 'ICU' | 'Maternity';
  totalBeds: number;
  beds: Bed[];
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  service: string;
  provider: string;
  appointmentDate: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "09:30 AM"
  status: 'Scheduled' | 'Checked In' | 'Completed' | 'Cancelled';
  notes?: string;
}

export interface BillItem {
  id: string;
  description: string;
  category: 'Consultation' | 'Laboratory' | 'Pharmacy' | 'Radiology' | 'Bed Charges' | 'Procedure';
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  patientId: string;
  patientName: string;
  date: string;
  items: BillItem[];
  subtotal: number;
  discount: number;
  grandTotal: number;
  amountPaid: number;
  balanceDue: number;
  status: 'Paid' | 'Pending' | 'Waived';
  paymentMethod?: 'Cash' | 'Mobile Money' | 'Insurance / NHIS' | 'Exempt';
}

export interface FacilityLocation {
  id: string;
  name: string;
  department: string;
}

export interface StaffUser {
  id: string;
  name: string;
  role: 'Physician' | 'Nurse' | 'Registration Clerk' | 'Lab Technician' | 'Pharmacist' | 'Radiologist' | 'Cashier';
  department: string;
}
