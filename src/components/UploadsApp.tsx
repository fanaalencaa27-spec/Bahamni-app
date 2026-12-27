import React, { useState, useRef, useId } from 'react';
import {
  Upload,
  FileText,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Search,
  Filter,
  Eye,
  Trash2,
  Download,
  Printer,
  RotateCw,
  ZoomIn,
  ZoomOut,
  X,
  FilePlus2,
  FolderOpen,
  User,
  Calendar,
  Tag,
  Stethoscope,
  ShieldCheck,
  FileSpreadsheet,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Maximize2,
  Sparkles,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import { PatientDocument, DocumentCategory, Patient } from '../types';
import { CATEGORY_COLORS, generateMedicalDocumentSvg } from '../data/mockDocuments';

export const UploadsApp: React.FC = () => {
  const {
    patients,
    patientDocuments,
    uploadPatientDocument,
    deletePatientDocument,
    currentUser,
    activePatientId,
    setActivePatientId,
    setSummaryPatientModalId,
  } = useHospital();

  // Selected patient for upload or filter
  const [selectedPatientForUpload, setSelectedPatientForUpload] = useState<string>(
    activePatientId || patients[0]?.id || ''
  );
  const [filterPatientId, setFilterPatientId] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Upload Form State
  const [isUploadPanelOpen, setIsUploadPanelOpen] = useState<boolean>(false);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [uploadFile, setUploadFile] = useState<{
    name: string;
    size: string;
    type: string;
    url: string;
  } | null>(null);

  const [docTitle, setDocTitle] = useState<string>('');
  const [docCategory, setDocCategory] = useState<DocumentCategory>('Clinical Note / Referral');
  const [docNotes, setDocNotes] = useState<string>('');
  const [docTags, setDocTags] = useState<string>('Routine');
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadSuccessToast, setUploadSuccessToast] = useState<string | null>(null);

  // Document Viewer Modal State
  const [viewingDoc, setViewingDoc] = useState<PatientDocument | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileInputId = useId();

  // Calculate statistics
  const totalDocsCount = patientDocuments.length;
  const insuranceDocsCount = patientDocuments.filter((d) => d.category === 'Insurance / ID Card').length;
  const labDocsCount = patientDocuments.filter((d) => d.category === 'Lab / Pathology Report').length;
  const imagingDocsCount = patientDocuments.filter((d) => d.category === 'Radiology / Imaging').length;
  const consentDocsCount = patientDocuments.filter((d) => d.category === 'Surgical Consent Form').length;

  // Handle Drag Events
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  // Process File
  const processSelectedFile = (file: File) => {
    const reader = new FileReader();
    const sizeFormatted =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.round(file.size / 1024)} KB`;

    reader.onload = (event) => {
      const resultUrl = event.target?.result as string;
      setUploadFile({
        name: file.name,
        size: sizeFormatted,
        type: file.type || 'application/octet-stream',
        url: resultUrl,
      });
      if (!docTitle) {
        // Auto-generate a clean readable title from filename
        const cleanName = file.name
          .replace(/\.[^/.]+$/, '')
          .replace(/[_-]/g, ' ')
          .replace(/\b\w/g, (l) => l.toUpperCase());
        setDocTitle(cleanName);
      }
    };

    if (file.type.startsWith('image/')) {
      reader.readAsDataURL(file);
    } else {
      // For PDF or other documents, still read data URL
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleManualFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processSelectedFile(e.target.files[0]);
    }
  };

  // Quick Preset Sample Document Generator
  const handleLoadSampleDocument = (type: 'insurance' | 'ultrasound' | 'referral' | 'consent') => {
    const pt = patients.find((p) => p.id === selectedPatientForUpload) || patients[0];
    const ptName = `${pt.givenName} ${pt.familyName}`;

    if (type === 'insurance') {
      setDocTitle(`NHIS Ghana Health Insurance Card Scan`);
      setDocCategory('Insurance / ID Card');
      setDocNotes('Biometric card front/back copy. Policy active and verified.');
      setDocTags('Insurance, ID, Verified');
      setUploadFile({
        name: `${pt.givenName.toLowerCase()}_nhis_card.jpg`,
        size: '1.3 MB',
        type: 'image/jpeg',
        url: generateMedicalDocumentSvg(
          'NATIONAL HEALTH INSURANCE CARD (NHIS)',
          'Insurance / ID Card',
          ptName,
          pt.id,
          `NHIS-${Math.floor(100000 + Math.random() * 900000)}`,
          [
            'Scheme: Ghana National Health Insurance Scheme (District Office)',
            'Tier: Primary Healthcare, Maternal Care, and Essential Drugs',
            'Cardholder: ' + ptName + ' | Biometric Verified',
            'Status: Active • Verified for OPD, IPD, and Pharmacy Protocols',
          ],
          '#059669'
        ),
      });
    } else if (type === 'ultrasound') {
      setDocTitle(`External Pelvic / Abdominal Ultrasound Scan`);
      setDocCategory('Radiology / Imaging');
      setDocNotes('Diagnostic ultrasound scan performed at Accra Medical Diagnostics Center.');
      setDocTags('Ultrasound, Imaging, Abdomen');
      setUploadFile({
        name: `${pt.givenName.toLowerCase()}_ultrasound_report.png`,
        size: '2.4 MB',
        type: 'image/png',
        url: generateMedicalDocumentSvg(
          'DIAGNOSTIC ULTRASOUND EXAMINATION',
          'Radiology / Imaging',
          ptName,
          pt.id,
          `US-${Math.floor(100000 + Math.random() * 900000)}`,
          [
            'Investigation: Complete Transabdominal Ultrasound Scan',
            'Organ Findings: Liver, gallbladder, spleen, and kidneys within normal architecture',
            'Focal Lesions: None identified. Free peritoneal fluid: Absent',
            'Sonologist Impression: Normal abdominal sonogram. Correlate with clinical picture.',
          ],
          '#4f46e5'
        ),
      });
    } else if (type === 'consent') {
      setDocTitle(`Informed Surgical & Anesthesia Consent`);
      setDocCategory('Surgical Consent Form');
      setDocNotes('Signed in presence of attending medical officer and clinical nurse.');
      setDocTags('Consent, Surgical, Legal');
      setUploadFile({
        name: `${pt.givenName.toLowerCase()}_surgical_consent_signed.jpg`,
        size: '1.7 MB',
        type: 'image/jpeg',
        url: generateMedicalDocumentSvg(
          'INFORMED SURGICAL & ANESTHETIC CONSENT',
          'Surgical Consent Form',
          ptName,
          pt.id,
          `CONSENT-${Math.floor(100000 + Math.random() * 900000)}`,
          [
            'Procedure: Inpatient Clinical Intervention / Minor Surgery',
            'Clinician: Dr. Maya Sen, MD | Witness: Registered Staff Nurse',
            'Statement: Full risks, benefits, and procedural alternatives explained in detail',
            'Signatures: Patient signature verified; digital biometric imprint confirmed.',
          ],
          '#7c3aed'
        ),
      });
    } else {
      setDocTitle(`Medical Referral Letter from Polyclinic`);
      setDocCategory('Clinical Note / Referral');
      setDocNotes('Direct referral note transfer from Community Health Center.');
      setDocTags('Referral, Clinical, Transfer');
      setUploadFile({
        name: `${pt.givenName.toLowerCase()}_referral_letter.pdf`,
        size: '920 KB',
        type: 'application/pdf',
        url: generateMedicalDocumentSvg(
          'CLINICAL MEDICAL REFERRAL LETTER',
          'Clinical Note / Referral',
          ptName,
          pt.id,
          `REF-${Math.floor(100000 + Math.random() * 900000)}`,
          [
            'Referring Facility: Municipal Health Post / Polyclinic',
            'Attending Clinician: Senior Medical Officer in Charge',
            'Clinical Summary: Transferred for specialist evaluation, lab workup, and hospital review',
            'Immediate Plan: Please admit/review in Bahmni OPD / Inpatient service',
          ],
          '#0284c7'
        ),
      });
    }
  };

  // Submit Upload
  const handleSaveUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) {
      alert('Please select or drag a document file to upload.');
      return;
    }
    if (!docTitle.trim()) {
      alert('Please enter a title for the document.');
      return;
    }
    if (!selectedPatientForUpload) {
      alert('Please select the target patient.');
      return;
    }

    setIsUploading(true);
    setUploadProgress(20);

    const timer1 = setTimeout(() => setUploadProgress(65), 150);
    const timer2 = setTimeout(() => {
      setUploadProgress(100);

      const parsedTags = docTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      uploadPatientDocument(selectedPatientForUpload, {
        title: docTitle.trim(),
        category: docCategory,
        fileName: uploadFile.name,
        fileType: uploadFile.type,
        fileSize: uploadFile.size,
        fileUrl: uploadFile.url,
        notes: docNotes.trim() || undefined,
        tags: parsedTags.length > 0 ? parsedTags : ['Uploaded'],
      });

      setIsUploading(false);
      setUploadProgress(0);
      setUploadFile(null);
      setDocTitle('');
      setDocNotes('');
      setIsUploadPanelOpen(false);

      const pt = patients.find((p) => p.id === selectedPatientForUpload);
      setUploadSuccessToast(
        `Successfully uploaded "${docTitle}" to ${pt ? pt.givenName + ' ' + pt.familyName : 'patient'}'s medical record!`
      );
      setTimeout(() => setUploadSuccessToast(null), 5000);
    }, 400);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  };

  // Filtered documents
  const filteredDocuments = patientDocuments.filter((doc) => {
    const matchesPatient = filterPatientId === 'all' || doc.patientId === filterPatientId;
    const matchesCategory = filterCategory === 'all' || doc.category === filterCategory;
    const matchesSearch =
      !searchQuery.trim() ||
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.patientId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (doc.notes && doc.notes.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesPatient && matchesCategory && matchesSearch;
  });

  const targetPatient = patients.find((p) => p.id === selectedPatientForUpload);

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Toast Notification */}
      {uploadSuccessToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-emerald-700 flex items-center gap-3 animate-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
          <div className="text-xs font-semibold">{uploadSuccessToast}</div>
          <button
            onClick={() => setUploadSuccessToast(null)}
            className="text-emerald-300 hover:text-white ml-2"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Screen Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-teal-50 text-[#005f6b] flex items-center justify-center font-bold shrink-0">
            <Upload className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 leading-tight">
                Patient Documents & Medical Records Upload
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800 border border-teal-300">
                Bahmni Media & PACS Archives
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Digitize, catalog, and archive external pathology slips, consent forms, insurance IDs, and outside clinical imaging
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            id="btn-trigger-upload-drawer"
            onClick={() => setIsUploadPanelOpen(!isUploadPanelOpen)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-xs ${
              isUploadPanelOpen
                ? 'bg-slate-800 text-white hover:bg-slate-900'
                : 'bg-[#005f6b] text-white hover:bg-[#004e58]'
            }`}
          >
            {isUploadPanelOpen ? (
              <>
                <X className="w-4 h-4" />
                <span>Close Upload Panel</span>
              </>
            ) : (
              <>
                <FilePlus2 className="w-4 h-4" />
                <span>Upload New Document</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Quick Repository Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
            <FolderOpen className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-slate-900 leading-none">{totalDocsCount}</div>
            <div className="text-[11px] text-slate-500 mt-1 font-medium">Total Archived Files</div>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-slate-900 leading-none">{insuranceDocsCount}</div>
            <div className="text-[11px] text-slate-500 mt-1 font-medium">Insurance / NHIS Cards</div>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-slate-900 leading-none">{labDocsCount}</div>
            <div className="text-[11px] text-slate-500 mt-1 font-medium">Outside Lab Reports</div>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-slate-900 leading-none">{consentDocsCount}</div>
            <div className="text-[11px] text-slate-500 mt-1 font-medium">Signed Consents</div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* INTERACTIVE UPLOAD SECTION (EXPANDABLE OR PROMINENT) */}
      {/* ========================================================= */}
      {isUploadPanelOpen && (
        <div className="bg-white rounded-xl border-2 border-teal-600/30 p-5 shadow-md animate-in fade-in slide-in-from-top-4 duration-200 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-800 flex items-center justify-center font-bold">
                <Upload className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Upload &amp; Digitize Patient Document
                </h2>
                <p className="text-xs text-slate-500">
                  Select or drag medical records, outside scans, pathology slips, or insurance cards
                </p>
              </div>
            </div>

            {/* Quick Sample Document Simulator Buttons */}
            <div className="hidden md:flex items-center gap-1.5 text-xs">
              <span className="text-slate-400 text-[11px] mr-1 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Quick Test Samples:
              </span>
              <button
                type="button"
                onClick={() => handleLoadSampleDocument('insurance')}
                className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-md text-[11px] font-semibold transition cursor-pointer"
              >
                + NHIS Card
              </button>
              <button
                type="button"
                onClick={() => handleLoadSampleDocument('ultrasound')}
                className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 rounded-md text-[11px] font-semibold transition cursor-pointer"
              >
                + Ultrasound
              </button>
              <button
                type="button"
                onClick={() => handleLoadSampleDocument('consent')}
                className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 rounded-md text-[11px] font-semibold transition cursor-pointer"
              >
                + Consent
              </button>
              <button
                type="button"
                onClick={() => handleLoadSampleDocument('referral')}
                className="px-2.5 py-1 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 rounded-md text-[11px] font-semibold transition cursor-pointer"
              >
                + Referral
              </button>
            </div>
          </div>

          <form onSubmit={handleSaveUpload} className="space-y-4">
            {/* Target Patient Selection Strip */}
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-teal-700" />
                <span className="text-xs font-bold text-slate-800">Target Patient:</span>
                <select
                  id="select-target-patient"
                  value={selectedPatientForUpload}
                  onChange={(e) => setSelectedPatientForUpload(e.target.value)}
                  className="bg-white border border-slate-300 text-slate-900 rounded-md px-3 py-1.5 text-xs font-semibold focus:ring-2 focus:ring-teal-500 focus:outline-none"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.id} — {p.givenName} {p.familyName} ({p.gender}, {p.age}y)
                    </option>
                  ))}
                </select>
              </div>

              {targetPatient && (
                <div className="text-xs text-slate-500 flex items-center gap-2">
                  <span>Active Visit: <strong className="text-teal-700">{targetPatient.activeVisit?.type || 'None'}</strong></span>
                  <span>• Ward: <strong>{targetPatient.assignedBed?.wardName || 'OPD'}</strong></span>
                </div>
              )}
            </div>

            {/* Drag & Drop File Zone (Supports both Drag-and-Drop and Manual Click) */}
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center ${
                dragActive
                  ? 'border-teal-500 bg-teal-50/70 scale-[1.005]'
                  : uploadFile
                  ? 'border-emerald-400 bg-emerald-50/30'
                  : 'border-slate-300 hover:border-teal-400 hover:bg-slate-50/50'
              }`}
            >
              <input
                ref={fileInputRef}
                id={fileInputId}
                type="file"
                accept="image/*,.pdf,.doc,.docx"
                onChange={handleManualFileChange}
                className="hidden"
              />

              {uploadFile ? (
                <div className="flex flex-col sm:flex-row items-center gap-4 text-left p-2">
                  <div className="w-16 h-16 rounded-xl bg-white border border-emerald-200 shadow-xs flex items-center justify-center overflow-hidden shrink-0">
                    {uploadFile.type.startsWith('image/') || uploadFile.url.startsWith('data:image') ? (
                      <img
                        src={uploadFile.url}
                        alt="Preview"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <FileText className="w-8 h-8 text-emerald-600" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">{uploadFile.name}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        {uploadFile.size}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Ready to attach to EMR record. Click or drag another file to replace.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setUploadFile(null);
                    }}
                    className="ml-auto text-xs text-rose-600 hover:text-rose-800 p-1.5 rounded-md hover:bg-rose-50"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center mx-auto">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      Drag &amp; drop medical document here, or <span className="text-[#005f6b] underline">browse files</span>
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      Supports JPG, PNG, Scanned PDFs, DICOM captures up to 25 MB
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Document Metadata Form Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Document Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Outside HbA1c Lab Report, Surgical Consent"
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Category Tag <span className="text-rose-500">*</span>
                </label>
                <select
                  value={docCategory}
                  onChange={(e) => setDocCategory(e.target.value as DocumentCategory)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none bg-white font-medium"
                >
                  <option value="Clinical Note / Referral">Clinical Note / Referral</option>
                  <option value="Lab / Pathology Report">Lab / Pathology Report</option>
                  <option value="Radiology / Imaging">Radiology / Imaging</option>
                  <option value="Surgical Consent Form">Surgical Consent Form</option>
                  <option value="Insurance / ID Card">Insurance / ID Card</option>
                  <option value="Discharge Summary">Discharge Summary</option>
                  <option value="Prescription / Slip">Prescription / Slip</option>
                  <option value="Other Medical Document">Other Medical Document</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Keywords / Tags (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Urgent, Post-Op, NHIS, Pathology"
                  value={docTags}
                  onChange={(e) => setDocTags(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1 text-xs">
                Clinical Observations &amp; Clinician Notes
              </label>
              <textarea
                rows={2}
                placeholder="Enter clinical impression, reference values, or details regarding this document..."
                value={docNotes}
                onChange={(e) => setDocNotes(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            {/* Progress Bar while uploading */}
            {isUploading && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Uploading &amp; Archiving to EMR...</span>
                  <span className="font-mono font-bold">{uploadProgress}%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-teal-600 transition-all duration-200"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Form Action Buttons */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setIsUploadPanelOpen(false);
                  setUploadFile(null);
                  setDocTitle('');
                  setDocNotes('');
                }}
                className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-100 rounded-lg text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUploading || !uploadFile}
                className={`px-5 py-2 rounded-lg text-xs font-bold text-white transition flex items-center gap-1.5 shadow-xs cursor-pointer ${
                  isUploading || !uploadFile
                    ? 'bg-slate-400 cursor-not-allowed'
                    : 'bg-[#005f6b] hover:bg-[#004e58]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save to Medical Record</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================= */}
      {/* FILTER & ARCHIVE REPOSITORY CONTROLS */}
      {/* ========================================================= */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by title, patient name, ID, or notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filters & View Toggles */}
          <div className="flex items-center gap-2 flex-wrap text-xs">
            {/* Filter by Patient */}
            <div className="flex items-center gap-1">
              <span className="text-slate-500 font-medium">Patient:</span>
              <select
                value={filterPatientId}
                onChange={(e) => setFilterPatientId(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none"
              >
                <option value="all">All Patients ({patients.length})</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.givenName} {p.familyName} ({p.id})
                  </option>
                ))}
              </select>
            </div>

            {/* Filter by Category */}
            <div className="flex items-center gap-1">
              <span className="text-slate-500 font-medium">Category:</span>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none"
              >
                <option value="all">All Categories</option>
                <option value="Insurance / ID Card">Insurance / ID Card</option>
                <option value="Clinical Note / Referral">Clinical Note / Referral</option>
                <option value="Lab / Pathology Report">Lab / Pathology Report</option>
                <option value="Radiology / Imaging">Radiology / Imaging</option>
                <option value="Surgical Consent Form">Surgical Consent Form</option>
                <option value="Discharge Summary">Discharge Summary</option>
                <option value="Prescription / Slip">Prescription / Slip</option>
                <option value="Other Medical Document">Other Medical Document</option>
              </select>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden p-0.5 bg-slate-50 ml-auto sm:ml-0">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-2.5 py-1 rounded text-xs font-semibold transition cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-white text-[#005f6b] shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Grid
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`px-2.5 py-1 rounded text-xs font-semibold transition cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-white text-[#005f6b] shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                List
              </button>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* DOCUMENTS DISPLAY AREA (GRID OR TABLE) */}
        {/* ========================================================= */}
        {filteredDocuments.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <FolderOpen className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-slate-700">No documents found matching filters</p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Try adjusting your search criteria or click "Upload New Document" to add an external record.
            </p>
            <button
              onClick={() => {
                setFilterPatientId('all');
                setFilterCategory('all');
                setSearchQuery('');
              }}
              className="text-xs font-bold text-teal-700 hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
            {filteredDocuments.map((doc) => {
              const colorConfig =
                CATEGORY_COLORS[doc.category] || CATEGORY_COLORS['Other Medical Document'];
              return (
                <div
                  key={doc.id}
                  className="bg-white rounded-xl border border-slate-200 hover:border-teal-400 transition-all shadow-2xs hover:shadow-md flex flex-col justify-between overflow-hidden group"
                >
                  {/* Card Thumbnail / Preview Header */}
                  <div
                    onClick={() => setViewingDoc(doc)}
                    className="h-36 bg-slate-100 border-b border-slate-100 relative overflow-hidden flex items-center justify-center cursor-pointer group-hover:opacity-95"
                  >
                    <img
                      src={doc.fileUrl}
                      alt={doc.title}
                      className="w-full h-full object-cover object-top"
                      referrerPolicy="no-referrer"
                    />

                    <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-white">
                      <span className="px-3 py-1.5 rounded-lg bg-slate-900/80 text-xs font-semibold flex items-center gap-1.5 backdrop-blur-xs">
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect Document</span>
                      </span>
                    </div>

                    {/* Category Badge Floating Top Left */}
                    <div className="absolute top-2 left-2">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold border shadow-2xs ${colorConfig.badge}`}
                      >
                        {doc.category}
                      </span>
                    </div>

                    {/* File Size Badge Floating Top Right */}
                    <div className="absolute top-2 right-2">
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-slate-900/70 text-white backdrop-blur-xs">
                        {doc.fileSize}
                      </span>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-baseline justify-between gap-1">
                        <span
                          onClick={() => setSummaryPatientModalId(doc.patientId)}
                          className="text-[11px] font-bold text-teal-800 hover:underline cursor-pointer flex items-center gap-1"
                          title="Open Patient 360 Chart"
                        >
                          <User className="w-3 h-3" />
                          {doc.patientName} ({doc.patientId})
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          {doc.uploadedDate}
                        </span>
                      </div>

                      <h3
                        onClick={() => setViewingDoc(doc)}
                        className="text-xs font-bold text-slate-800 line-clamp-1 mt-1 group-hover:text-[#005f6b] cursor-pointer"
                        title={doc.title}
                      >
                        {doc.title}
                      </h3>

                      {doc.notes && (
                        <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                          {doc.notes}
                        </p>
                      )}
                    </div>

                    {/* Tags & Action Bar */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 mt-2">
                      <div className="flex items-center gap-1 flex-wrap">
                        {doc.tags?.slice(0, 2).map((tag, idx) => (
                          <span
                            key={idx}
                            className="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 text-slate-600 font-medium"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setViewingDoc(doc)}
                          className="p-1.5 text-slate-500 hover:text-teal-700 hover:bg-teal-50 rounded-md transition cursor-pointer"
                          title="View Full Document"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Are you sure you want to delete "${doc.title}"?`)) {
                              deletePatientDocument(doc.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition cursor-pointer"
                          title="Delete Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Table / List View */
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Document Title</th>
                  <th className="py-2.5 px-3">Patient</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">File Specs</th>
                  <th className="py-2.5 px-3">Uploaded Date</th>
                  <th className="py-2.5 px-3">Archived By</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDocuments.map((doc) => {
                  const colorConfig =
                    CATEGORY_COLORS[doc.category] || CATEGORY_COLORS['Other Medical Document'];
                  return (
                    <tr key={doc.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-3">
                        <div
                          onClick={() => setViewingDoc(doc)}
                          className="font-bold text-slate-900 hover:text-teal-700 cursor-pointer flex items-center gap-2"
                        >
                          <FileText className="w-4 h-4 text-teal-700 shrink-0" />
                          <span>{doc.title}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono pl-6 truncate max-w-xs">
                          {doc.fileName}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <button
                          onClick={() => setSummaryPatientModalId(doc.patientId)}
                          className="font-semibold text-teal-800 hover:underline cursor-pointer block text-left"
                        >
                          {doc.patientName}
                        </button>
                        <span className="font-mono text-[10px] text-slate-400">{doc.patientId}</span>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${colorConfig.badge}`}
                        >
                          {doc.category}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-500 font-mono text-[11px]">
                        {doc.fileSize}
                      </td>
                      <td className="py-3 px-3 text-slate-600 font-mono text-[11px]">
                        {doc.uploadedDate}
                      </td>
                      <td className="py-3 px-3 text-slate-600">{doc.uploadedBy}</td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setViewingDoc(doc)}
                            className="p-1.5 text-slate-600 hover:text-teal-700 hover:bg-teal-50 rounded-md transition cursor-pointer"
                            title="Inspect Document"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Are you sure you want to delete "${doc.title}"?`)) {
                                deletePatientDocument(doc.id);
                              }
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition cursor-pointer"
                            title="Delete Record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* HIGH-FIDELITY DOCUMENT VIEWER & INSPECTION MODAL */}
      {/* ========================================================= */}
      {viewingDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-5xl w-full max-h-[94vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Viewer Header */}
            <div className="p-4 bg-gradient-to-r from-[#005f6b] to-[#00838f] text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center text-white shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold leading-tight">{viewingDoc.title}</h2>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white">
                      {viewingDoc.category}
                    </span>
                  </div>
                  <p className="text-xs text-teal-100/90 mt-0.5">
                    Patient: <strong>{viewingDoc.patientName}</strong> ({viewingDoc.patientId}) •
                    Uploaded {viewingDoc.uploadedDate} by {viewingDoc.uploadedBy}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Print Button */}
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
                  title="Print Document"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Print</span>
                </button>

                {/* Close Button */}
                <button
                  onClick={() => {
                    setViewingDoc(null);
                    setZoomLevel(1);
                    setRotation(0);
                  }}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Viewer Toolbar */}
            <div className="bg-slate-100 border-b border-slate-200 px-4 py-2 flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-slate-600 font-semibold">Viewer Controls:</span>
                <button
                  onClick={() => setZoomLevel((z) => Math.min(z + 0.25, 2.5))}
                  className="p-1.5 bg-white rounded border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setZoomLevel((z) => Math.max(z - 0.25, 0.5))}
                  className="p-1.5 bg-white rounded border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    setZoomLevel(1);
                    setRotation(0);
                  }}
                  className="px-2 py-1 bg-white rounded border border-slate-300 text-slate-700 hover:bg-slate-50 text-[11px] font-medium cursor-pointer"
                >
                  Reset ({Math.round(zoomLevel * 100)}%)
                </button>
                <button
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  className="p-1.5 bg-white rounded border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer flex items-center gap-1"
                  title="Rotate 90 degrees"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-mono">{rotation}°</span>
                </button>
              </div>

              <div className="text-[11px] font-mono text-slate-500">
                File: {viewingDoc.fileName} ({viewingDoc.fileSize})
              </div>
            </div>

            {/* Viewer Stage and Metadata Sidebar */}
            <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              {/* Document Canvas Area (8 cols) */}
              <div className="lg:col-span-8 bg-slate-900/90 p-4 sm:p-6 overflow-auto flex items-center justify-center min-h-[350px]">
                <div
                  className="transition-transform duration-200 shadow-2xl origin-center"
                  style={{
                    transform: `scale(${zoomLevel}) rotate(${rotation}deg)`,
                  }}
                >
                  <img
                    src={viewingDoc.fileUrl}
                    alt={viewingDoc.title}
                    className="max-h-[70vh] max-w-full rounded-md object-contain select-none"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>

              {/* Metadata & Clinical Notes Sidebar (4 cols) */}
              <div className="lg:col-span-4 bg-white p-4 sm:p-5 border-l border-slate-200 overflow-y-auto space-y-4 text-xs">
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block mb-1">
                    Document Category
                  </span>
                  <span
                    className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold border ${
                      CATEGORY_COLORS[viewingDoc.category]?.badge ||
                      CATEGORY_COLORS['Other Medical Document'].badge
                    }`}
                  >
                    {viewingDoc.category}
                  </span>
                </div>

                <div className="space-y-1.5 border-t border-slate-100 pt-3">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">
                    Patient Details
                  </span>
                  <div className="font-bold text-slate-900 text-sm">{viewingDoc.patientName}</div>
                  <div className="font-mono text-teal-800">Hospital ID: {viewingDoc.patientId}</div>
                  <button
                    onClick={() => {
                      setSummaryPatientModalId(viewingDoc.patientId);
                      setViewingDoc(null);
                    }}
                    className="text-[11px] text-teal-700 hover:underline font-semibold flex items-center gap-1 pt-1"
                  >
                    <User className="w-3 h-3" />
                    <span>View Patient 360 Chart</span>
                  </button>
                </div>

                <div className="space-y-1.5 border-t border-slate-100 pt-3">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">
                    Archive Metadata
                  </span>
                  <div className="flex justify-between text-slate-600">
                    <span>Archived On:</span>
                    <span className="font-mono font-semibold">{viewingDoc.uploadedDate}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Archived By:</span>
                    <span className="font-semibold">{viewingDoc.uploadedBy}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>File Name:</span>
                    <span className="font-mono text-[11px] truncate max-w-[150px]">{viewingDoc.fileName}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>File Size:</span>
                    <span className="font-mono font-semibold">{viewingDoc.fileSize}</span>
                  </div>
                </div>

                {viewingDoc.notes && (
                  <div className="space-y-1 border-t border-slate-100 pt-3">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">
                      Clinical Notes &amp; Observations
                    </span>
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-700 leading-relaxed">
                      {viewingDoc.notes}
                    </div>
                  </div>
                )}

                {viewingDoc.tags && viewingDoc.tags.length > 0 && (
                  <div className="space-y-1.5 border-t border-slate-100 pt-3">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">
                      Associated Tags
                    </span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {viewingDoc.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded text-[11px] bg-teal-50 text-teal-800 border border-teal-200 font-medium"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-4 border-t border-slate-100 flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (confirm(`Are you sure you want to delete "${viewingDoc.title}"?`)) {
                        deletePatientDocument(viewingDoc.id);
                        setViewingDoc(null);
                      }
                    }}
                    className="w-full py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Record</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
