import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  AppId,
  Patient,
  Ward,
  Appointment,
  Invoice,
  FacilityLocation,
  StaffUser,
  Vitals,
  Diagnosis,
  Medication,
  LabOrder,
  RadiologyOrder,
  Encounter,
  PatientDocument,
  DocumentCategory,
  CodingRecord,
  CodingDiagnosisEntry,
  CodingProcedureEntry,
  PhysicianQuery,
} from '../types';
import {
  FACILITY_LOCATIONS,
  STAFF_USERS,
  INITIAL_PATIENTS,
  INITIAL_WARDS,
  INITIAL_APPOINTMENTS,
  INITIAL_INVOICES,
} from '../data/mockData';
import { INITIAL_SAMPLE_DOCUMENTS } from '../data/mockDocuments';
import { INITIAL_CODING_RECORDS } from '../data/mockCodingData';

interface HospitalContextType {
  activeApp: AppId;
  setActiveApp: (app: AppId) => void;
  currentLocation: FacilityLocation;
  setCurrentLocation: (loc: FacilityLocation) => void;
  currentUser: StaffUser;
  setCurrentUser: (u: StaffUser) => void;
  patients: Patient[];
  activePatientId: string | null;
  setActivePatientId: (id: string | null) => void;
  selectedPatient: Patient | null;
  summaryPatientModalId: string | null;
  setSummaryPatientModalId: (id: string | null) => void;
  wards: Ward[];
  appointments: Appointment[];
  invoices: Invoice[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  // Patient & Clinical actions
  registerPatient: (data: {
    givenName: string;
    familyName: string;
    gender: 'Female' | 'Male' | 'Other';
    birthDate: string;
    age: number;
    phone: string;
    village: string;
    district: string;
    bloodGroup: Patient['bloodGroup'];
    emergencyName: string;
    emergencyRelation: string;
    emergencyPhone: string;
    nationalId?: string;
    startVisitNow?: boolean;
    visitType?: 'OPD' | 'IPD' | 'Emergency';
    chiefComplaint?: string;
  }) => Patient;
  startVisit: (patientId: string, type: 'OPD' | 'IPD' | 'Emergency', department: string, chiefComplaint?: string) => void;
  endVisit: (patientId: string) => void;
  recordVitals: (patientId: string, vitals: Vitals) => void;
  addDiagnosis: (patientId: string, diag: { code: string; name: string; status: 'Presumed' | 'Confirmed' }) => void;
  addMedication: (patientId: string, med: { drugName: string; dose: string; route: any; frequency: string; duration: string; instructions: string }) => void;
  dispenseMedication: (patientId: string, medicationId: string) => void;
  addLabOrder: (patientId: string, testName: string, category: any, sampleType: any) => void;
  updateLabSampleStatus: (labOrderId: string, status: LabOrder['sampleStatus']) => void;
  enterLabResult: (labOrderId: string, result: string, isAbnormal: boolean, referenceRange?: string, unit?: string) => void;
  verifyLabResult: (labOrderId: string) => void;
  addRadiologyOrder: (patientId: string, modality: any, bodyPart: string, indication: string) => void;
  completeRadiologyReport: (orderId: string, findings: string, impression: string) => void;
  admitToBed: (patientId: string, wardId: string, bedNumber: string) => void;
  transferBed: (patientId: string, newWardId: string, newBedNumber: string) => void;
  dischargeBed: (patientId: string) => void;
  bookAppointment: (apt: Omit<Appointment, 'id' | 'status'>) => void;
  updateAppointmentStatus: (aptId: string, status: Appointment['status']) => void;
  createInvoice: (patientId: string, items: { description: string; category: any; quantity: number; unitPrice: number }[]) => void;
  payInvoice: (invoiceId: string, method: Invoice['paymentMethod']) => void;
  // Patient Documents & Uploads
  patientDocuments: PatientDocument[];
  uploadPatientDocument: (
    patientId: string,
    doc: {
      title: string;
      category: DocumentCategory;
      fileName: string;
      fileType: string;
      fileSize: string;
      fileUrl: string;
      notes?: string;
      tags?: string[];
    }
  ) => void;
  deletePatientDocument: (documentId: string) => void;
  // Medical Coding (HIM)
  codingRecords: CodingRecord[];
  updateCodingRecord: (recordId: string, data: Partial<CodingRecord>) => void;
  addDiagnosisToRecord: (recordId: string, diag: Omit<CodingDiagnosisEntry, 'id'>) => void;
  removeDiagnosisFromRecord: (recordId: string, diagId: string) => void;
  addProcedureToRecord: (recordId: string, proc: Omit<CodingProcedureEntry, 'id'>) => void;
  removeProcedureFromRecord: (recordId: string, procId: string) => void;
  sendPhysicianQuery: (recordId: string, queryText: string, doctorName: string) => void;
  finalizeCodingRecord: (recordId: string) => void;
  // Stats
  quickStats: {
    totalPatients: number;
    opdQueueCount: number;
    pendingLabCount: number;
    pendingPharmCount: number;
    occupiedBedsCount: number;
    totalBedsCount: number;
    todayAppointmentsCount: number;
    pendingBillsCount: number;
    uploadedDocsCount: number;
    pendingCodingCount: number;
  };
}

const HospitalContext = createContext<HospitalContextType | undefined>(undefined);

export const HospitalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeApp, setActiveApp] = useState<AppId>('launcher');
  const [currentLocation, setCurrentLocation] = useState<FacilityLocation>(FACILITY_LOCATIONS[0]);
  const [currentUser, setCurrentUser] = useState<StaffUser>(STAFF_USERS[0]);
  const [patients, setPatients] = useState<Patient[]>(() =>
    INITIAL_PATIENTS.map((p) => ({
      ...p,
      documents: p.documents || INITIAL_SAMPLE_DOCUMENTS.filter((d) => d.patientId === p.id),
    }))
  );
  const [activePatientId, setActivePatientId] = useState<string | null>(INITIAL_PATIENTS[0].id);
  const [summaryPatientModalId, setSummaryPatientModalId] = useState<string | null>(null);
  const [wards, setWards] = useState<Ward[]>(INITIAL_WARDS);
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [codingRecords, setCodingRecords] = useState<CodingRecord[]>(INITIAL_CODING_RECORDS);
  const [searchQuery, setSearchQuery] = useState('');

  const selectedPatient = patients.find((p) => p.id === activePatientId) || null;

  // Patient Registration
  const registerPatient = (data: {
    givenName: string;
    familyName: string;
    gender: 'Female' | 'Male' | 'Other';
    birthDate: string;
    age: number;
    phone: string;
    village: string;
    district: string;
    bloodGroup: Patient['bloodGroup'];
    emergencyName: string;
    emergencyRelation: string;
    emergencyPhone: string;
    nationalId?: string;
    startVisitNow?: boolean;
    visitType?: 'OPD' | 'IPD' | 'Emergency';
    chiefComplaint?: string;
  }) => {
    const nextIdNum = 20345 + patients.length;
    const newId = `GAN${nextIdNum}`;
    const today = new Date().toISOString().split('T')[0];

    const newPatient: Patient = {
      id: newId,
      nationalId: data.nationalId || `GH-${Math.floor(100000 + Math.random() * 900000)}-N`,
      givenName: data.givenName,
      familyName: data.familyName,
      gender: data.gender,
      age: data.age,
      birthDate: data.birthDate,
      phone: data.phone,
      village: data.village,
      district: data.district,
      bloodGroup: data.bloodGroup,
      emergencyContact: {
        name: data.emergencyName,
        relationship: data.emergencyRelation,
        phone: data.emergencyPhone,
      },
      allergies: [],
      registeredDate: today,
      pastVisitsCount: 0,
      encounters: [],
      vitalsHistory: [],
      diagnoses: [],
      medications: [],
      labOrders: [],
      radiologyOrders: [],
    };

    if (data.startVisitNow) {
      const vType = data.visitType || 'OPD';
      newPatient.activeVisit = {
        id: `vis-${Date.now()}`,
        type: vType,
        startDate: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
        department: currentLocation.name,
        attendingDoctor: currentUser.name,
        status: 'Active',
        chiefComplaint: data.chiefComplaint || 'Initial general consultation',
      };
      newPatient.encounters = [
        {
          id: `enc-${Date.now()}`,
          patientId: newId,
          patientName: `${data.givenName} ${data.familyName}`,
          encounterType: vType,
          department: currentLocation.name,
          location: currentLocation.name,
          provider: currentUser.name,
          encounterDate: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
          chiefComplaint: data.chiefComplaint || 'Initial general consultation',
        },
      ];
    }

    setPatients((prev) => [newPatient, ...prev]);
    setActivePatientId(newId);
    return newPatient;
  };

  const startVisit = (patientId: string, type: 'OPD' | 'IPD' | 'Emergency', department: string, chiefComplaint?: string) => {
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id !== patientId) return p;
        const newEnc: Encounter = {
          id: `enc-${Date.now()}`,
          patientId: p.id,
          patientName: `${p.givenName} ${p.familyName}`,
          encounterType: type,
          department: department || (type === 'OPD' ? 'General OPD' : type === 'IPD' ? 'Inpatient Ward' : 'Casualty / Emergency'),
          location: department,
          provider: currentUser.name,
          encounterDate: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
          chiefComplaint: chiefComplaint || 'Consultation visit',
        };
        return {
          ...p,
          encounters: [newEnc, ...(p.encounters || [])],
          activeVisit: {
            id: `vis-${Date.now()}`,
            type,
            startDate: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
            department,
            attendingDoctor: currentUser.name,
            status: 'Active',
            chiefComplaint: chiefComplaint || 'Consultation visit',
          },
        };
      })
    );
  };

  const endVisit = (patientId: string) => {
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id !== patientId) return p;
        return {
          ...p,
          pastVisitsCount: p.pastVisitsCount + 1,
          activeVisit: undefined,
        };
      })
    );
  };

  const recordVitals = (patientId: string, vitals: Vitals) => {
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id !== patientId) return p;
        return {
          ...p,
          vitalsHistory: [vitals, ...p.vitalsHistory],
        };
      })
    );
  };

  const addDiagnosis = (patientId: string, diag: { code: string; name: string; status: 'Presumed' | 'Confirmed' }) => {
    const newDiag: Diagnosis = {
      id: `diag-${Date.now()}`,
      code: diag.code,
      name: diag.name,
      status: diag.status,
      date: new Date().toISOString().split('T')[0],
      physician: currentUser.name,
    };
    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? { ...p, diagnoses: [newDiag, ...p.diagnoses] } : p))
    );
  };

  const addMedication = (
    patientId: string,
    med: { drugName: string; dose: string; route: any; frequency: string; duration: string; instructions: string }
  ) => {
    const newMed: Medication = {
      id: `med-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      drugName: med.drugName,
      dose: med.dose,
      route: med.route,
      frequency: med.frequency,
      duration: med.duration,
      instructions: med.instructions,
      prescribedDate: new Date().toISOString().split('T')[0],
      prescribedBy: currentUser.name,
      dispensedStatus: 'Pending',
    };
    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? { ...p, medications: [newMed, ...p.medications] } : p))
    );
  };

  const dispenseMedication = (patientId: string, medicationId: string) => {
    const now = new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' });
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id !== patientId) return p;
        return {
          ...p,
          medications: p.medications.map((m) =>
            m.id === medicationId
              ? {
                  ...m,
                  dispensedStatus: 'Dispensed',
                  dispensedDate: now,
                  dispensedBy: currentUser.name,
                }
              : m
          ),
        };
      })
    );
  };

  const addLabOrder = (patientId: string, testName: string, category: any, sampleType: any) => {
    const pt = patients.find((p) => p.id === patientId);
    const newOrder: LabOrder = {
      id: `lab-${Date.now()}`,
      patientId,
      patientName: pt ? `${pt.givenName} ${pt.familyName}` : 'Patient',
      testName,
      category,
      orderedDate: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
      orderedBy: currentUser.name,
      sampleStatus: 'Sample Needed',
      sampleType,
    };
    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? { ...p, labOrders: [newOrder, ...p.labOrders] } : p))
    );
  };

  const updateLabSampleStatus = (labOrderId: string, status: LabOrder['sampleStatus']) => {
    setPatients((prev) =>
      prev.map((p) => ({
        ...p,
        labOrders: p.labOrders.map((lo) => (lo.id === labOrderId ? { ...lo, sampleStatus: status } : lo)),
      }))
    );
  };

  const enterLabResult = (
    labOrderId: string,
    result: string,
    isAbnormal: boolean,
    referenceRange?: string,
    unit?: string
  ) => {
    const now = new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' });
    setPatients((prev) =>
      prev.map((p) => ({
        ...p,
        labOrders: p.labOrders.map((lo) =>
          lo.id === labOrderId
            ? {
                ...lo,
                result,
                isAbnormal,
                referenceRange: referenceRange || lo.referenceRange,
                unit: unit || lo.unit,
                sampleStatus: 'Completed',
                completedDate: now,
                verifiedBy: currentUser.name,
              }
            : lo
        ),
      }))
    );
  };

  const verifyLabResult = (labOrderId: string) => {
    setPatients((prev) =>
      prev.map((p) => ({
        ...p,
        labOrders: p.labOrders.map((lo) =>
          lo.id === labOrderId ? { ...lo, verifiedBy: currentUser.name } : lo
        ),
      }))
    );
  };

  const addRadiologyOrder = (patientId: string, modality: any, bodyPart: string, indication: string) => {
    const pt = patients.find((p) => p.id === patientId);
    const newRad: RadiologyOrder = {
      id: `rad-${Date.now()}`,
      patientId,
      patientName: pt ? `${pt.givenName} ${pt.familyName}` : 'Patient',
      modality,
      bodyPart,
      indication,
      orderedDate: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
      orderedBy: currentUser.name,
      status: 'Pending',
    };
    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? { ...p, radiologyOrders: [newRad, ...p.radiologyOrders] } : p))
    );
  };

  const completeRadiologyReport = (orderId: string, findings: string, impression: string) => {
    const now = new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' });
    setPatients((prev) =>
      prev.map((p) => ({
        ...p,
        radiologyOrders: p.radiologyOrders.map((ro) =>
          ro.id === orderId
            ? {
                ...ro,
                findings,
                impression,
                status: 'Reported',
                reportedBy: currentUser.name,
                reportedDate: now,
                imageUrl: ro.imageUrl || 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=800&q=80',
              }
            : ro
        ),
      }))
    );
  };

  // Bed & Inpatient Management
  const admitToBed = (patientId: string, wardId: string, bedNumber: string) => {
    const pt = patients.find((p) => p.id === patientId);
    if (!pt) return;
    const ward = wards.find((w) => w.id === wardId);
    const now = new Date().toISOString().split('T')[0];

    // Update patient assignedBed
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id !== patientId) return p;
        return {
          ...p,
          assignedBed: {
            wardId,
            wardName: ward?.name || 'General Ward',
            bedNumber,
            admittedDate: now,
          },
          activeVisit: p.activeVisit || {
            id: `vis-${Date.now()}`,
            type: 'IPD',
            startDate: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
            department: ward?.name || 'Inpatient',
            attendingDoctor: currentUser.name,
            status: 'Active',
            chiefComplaint: 'Inpatient admission',
          },
        };
      })
    );

    // Update Ward bed status
    setWards((prev) =>
      prev.map((w) => {
        if (w.id !== wardId) return w;
        return {
          ...w,
          beds: w.beds.map((b) =>
            b.bedNumber === bedNumber
              ? {
                  ...b,
                  status: 'Occupied',
                  patientId: pt.id,
                  patientName: `${pt.givenName} ${pt.familyName}`,
                  gender: pt.gender,
                  admittedDate: now,
                  diagnosis: pt.diagnoses[0]?.name || 'Admitted for Observation',
                  attendingPhysician: currentUser.name,
                }
              : b
          ),
        };
      })
    );
  };

  const transferBed = (patientId: string, newWardId: string, newBedNumber: string) => {
    // Clear old bed
    setWards((prev) =>
      prev.map((w) => ({
        ...w,
        beds: w.beds.map((b) =>
          b.patientId === patientId
            ? {
                ...b,
                status: 'Cleaning',
                patientId: undefined,
                patientName: undefined,
                gender: undefined,
                admittedDate: undefined,
                diagnosis: undefined,
                attendingPhysician: undefined,
              }
            : b
        ),
      }))
    );

    // Assign new bed
    admitToBed(patientId, newWardId, newBedNumber);
  };

  const dischargeBed = (patientId: string) => {
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id !== patientId) return p;
        return {
          ...p,
          assignedBed: undefined,
          activeVisit: p.activeVisit ? { ...p.activeVisit, status: 'Closed', endDate: new Date().toLocaleString() } : undefined,
          pastVisitsCount: p.pastVisitsCount + 1,
        };
      })
    );

    setWards((prev) =>
      prev.map((w) => ({
        ...w,
        beds: w.beds.map((b) =>
          b.patientId === patientId
            ? {
                ...b,
                status: 'Available',
                patientId: undefined,
                patientName: undefined,
                gender: undefined,
                admittedDate: undefined,
                diagnosis: undefined,
                attendingPhysician: undefined,
              }
            : b
        ),
      }))
    );
  };

  // Appointments
  const bookAppointment = (apt: Omit<Appointment, 'id' | 'status'>) => {
    const newApt: Appointment = {
      ...apt,
      id: `apt-${Date.now()}`,
      status: 'Scheduled',
    };
    setAppointments((prev) => [newApt, ...prev]);
  };

  const updateAppointmentStatus = (aptId: string, status: Appointment['status']) => {
    setAppointments((prev) => prev.map((a) => (a.id === aptId ? { ...a, status } : a)));
  };

  // Billing
  const createInvoice = (patientId: string, items: { description: string; category: any; quantity: number; unitPrice: number }[]) => {
    const pt = patients.find((p) => p.id === patientId);
    const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const invNumber = `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: invNumber,
      patientId,
      patientName: pt ? `${pt.givenName} ${pt.familyName}` : 'Patient',
      date: new Date().toISOString().split('T')[0],
      items: items.map((i, idx) => ({
        id: `bi-${Date.now()}-${idx}`,
        description: i.description,
        category: i.category,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        total: i.quantity * i.unitPrice,
      })),
      subtotal,
      discount: 0,
      grandTotal: subtotal,
      amountPaid: 0,
      balanceDue: subtotal,
      status: 'Pending',
    };

    setInvoices((prev) => [newInvoice, ...prev]);
  };

  const payInvoice = (invoiceId: string, method: Invoice['paymentMethod']) => {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id !== invoiceId) return inv;
        return {
          ...inv,
          amountPaid: inv.grandTotal,
          balanceDue: 0,
          status: 'Paid',
          paymentMethod: method,
        };
      })
    );
  };

  // Patient Documents & Uploads
  const patientDocuments = patients.flatMap((p) => p.documents || []);

  const uploadPatientDocument = (
    patientId: string,
    doc: {
      title: string;
      category: DocumentCategory;
      fileName: string;
      fileType: string;
      fileSize: string;
      fileUrl: string;
      notes?: string;
      tags?: string[];
    }
  ) => {
    const pt = patients.find((p) => p.id === patientId);
    const newDoc: PatientDocument = {
      id: `doc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      patientId,
      patientName: pt ? `${pt.givenName} ${pt.familyName}` : 'Patient',
      title: doc.title,
      category: doc.category,
      fileName: doc.fileName,
      fileType: doc.fileType,
      fileSize: doc.fileSize,
      fileUrl: doc.fileUrl,
      uploadedDate: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
      uploadedBy: currentUser.name,
      notes: doc.notes,
      tags: doc.tags,
    };

    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? { ...p, documents: [newDoc, ...(p.documents || [])] }
          : p
      )
    );
  };

  const deletePatientDocument = (documentId: string) => {
    setPatients((prev) =>
      prev.map((p) => ({
        ...p,
        documents: (p.documents || []).filter((d) => d.id !== documentId),
      }))
    );
  };

  // Clinical Coding & Classification (HIM)
  const updateCodingRecord = (recordId: string, data: Partial<CodingRecord>) => {
    setCodingRecords((prev) =>
      prev.map((rec) => (rec.id === recordId ? { ...rec, ...data } : rec))
    );
  };

  const addDiagnosisToRecord = (recordId: string, diag: Omit<CodingDiagnosisEntry, 'id'>) => {
    const newEntry: CodingDiagnosisEntry = {
      ...diag,
      id: `cd-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    };
    setCodingRecords((prev) =>
      prev.map((rec) => {
        if (rec.id !== recordId) return rec;
        // If adding a principal diagnosis, demote existing principal to secondary
        let updatedDiagnoses = [...rec.diagnoses];
        if (diag.type === 'Principal') {
          updatedDiagnoses = updatedDiagnoses.map((d) => ({ ...d, type: 'Secondary' as const }));
        }
        return {
          ...rec,
          diagnoses: [...updatedDiagnoses, newEntry],
          status: rec.status === 'Uncoded' ? 'In Progress' : rec.status,
        };
      })
    );
  };

  const removeDiagnosisFromRecord = (recordId: string, diagId: string) => {
    setCodingRecords((prev) =>
      prev.map((rec) => {
        if (rec.id !== recordId) return rec;
        return {
          ...rec,
          diagnoses: rec.diagnoses.filter((d) => d.id !== diagId),
        };
      })
    );
  };

  const addProcedureToRecord = (recordId: string, proc: Omit<CodingProcedureEntry, 'id'>) => {
    const newProc: CodingProcedureEntry = {
      ...proc,
      id: `cp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    };
    setCodingRecords((prev) =>
      prev.map((rec) => {
        if (rec.id !== recordId) return rec;
        return {
          ...rec,
          procedures: [...rec.procedures, newProc],
          status: rec.status === 'Uncoded' ? 'In Progress' : rec.status,
        };
      })
    );
  };

  const removeProcedureFromRecord = (recordId: string, procId: string) => {
    setCodingRecords((prev) =>
      prev.map((rec) => {
        if (rec.id !== recordId) return rec;
        return {
          ...rec,
          procedures: rec.procedures.filter((p) => p.id !== procId),
        };
      })
    );
  };

  const sendPhysicianQuery = (recordId: string, queryText: string, doctorName: string) => {
    const newQuery: PhysicianQuery = {
      id: `pq-${Date.now()}`,
      doctorName,
      queryText,
      date: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
      status: 'Open',
    };
    setCodingRecords((prev) =>
      prev.map((rec) => {
        if (rec.id !== recordId) return rec;
        return {
          ...rec,
          status: 'Query Sent',
          queries: [...rec.queries, newQuery],
        };
      })
    );
  };

  const finalizeCodingRecord = (recordId: string) => {
    setCodingRecords((prev) =>
      prev.map((rec) => {
        if (rec.id !== recordId) return rec;
        return {
          ...rec,
          status: 'Coded',
          codedDate: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
          assignedCoder: currentUser.name,
        };
      })
    );
  };

  // Quick Stats
  const opdQueueCount = patients.filter((p) => p.activeVisit?.type === 'OPD' && p.activeVisit?.status === 'Active').length;
  const allLabOrders = patients.flatMap((p) => p.labOrders);
  const pendingLabCount = allLabOrders.filter((l) => l.sampleStatus !== 'Completed').length;
  const allMeds = patients.flatMap((p) => p.medications);
  const pendingPharmCount = allMeds.filter((m) => m.dispensedStatus === 'Pending').length;

  let totalBedsCount = 0;
  let occupiedBedsCount = 0;
  wards.forEach((w) => {
    totalBedsCount += w.beds.length;
    occupiedBedsCount += w.beds.filter((b) => b.status === 'Occupied').length;
  });

  const today = new Date().toISOString().split('T')[0];
  const todayAppointmentsCount = appointments.filter((a) => a.appointmentDate === today).length;
  const pendingBillsCount = invoices.filter((i) => i.status === 'Pending').length;
  const pendingCodingCount = codingRecords.filter((r) => r.status !== 'Coded').length;

  return (
    <HospitalContext.Provider
      value={{
        activeApp,
        setActiveApp,
        currentLocation,
        setCurrentLocation,
        currentUser,
        setCurrentUser,
        patients,
        activePatientId,
        setActivePatientId,
        selectedPatient,
        summaryPatientModalId,
        setSummaryPatientModalId,
        wards,
        appointments,
        invoices,
        searchQuery,
        setSearchQuery,
        registerPatient,
        startVisit,
        endVisit,
        recordVitals,
        addDiagnosis,
        addMedication,
        dispenseMedication,
        addLabOrder,
        updateLabSampleStatus,
        enterLabResult,
        verifyLabResult,
        addRadiologyOrder,
        completeRadiologyReport,
        admitToBed,
        transferBed,
        dischargeBed,
        bookAppointment,
        updateAppointmentStatus,
        createInvoice,
        payInvoice,
        patientDocuments,
        uploadPatientDocument,
        deletePatientDocument,
        codingRecords,
        updateCodingRecord,
        addDiagnosisToRecord,
        removeDiagnosisFromRecord,
        addProcedureToRecord,
        removeProcedureFromRecord,
        sendPhysicianQuery,
        finalizeCodingRecord,
        quickStats: {
          totalPatients: patients.length,
          opdQueueCount,
          pendingLabCount,
          pendingPharmCount,
          occupiedBedsCount,
          totalBedsCount,
          todayAppointmentsCount,
          pendingBillsCount,
          uploadedDocsCount: patientDocuments.length,
          pendingCodingCount,
        },
      }}
    >
      {children}
    </HospitalContext.Provider>
  );
};

export const useHospital = () => {
  const context = useContext(HospitalContext);
  if (!context) {
    throw new Error('useHospital must be used within a HospitalProvider');
  }
  return context;
};
