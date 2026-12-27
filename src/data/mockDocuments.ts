import { PatientDocument, DocumentCategory } from '../types';

export const CATEGORY_COLORS: Record<
  DocumentCategory,
  { bg: string; text: string; border: string; badge: string }
> = {
  'Insurance / ID Card': {
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
  'Clinical Note / Referral': {
    bg: 'bg-sky-50',
    text: 'text-sky-800',
    border: 'border-sky-200',
    badge: 'bg-sky-100 text-sky-800 border-sky-300',
  },
  'Lab / Pathology Report': {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    badge: 'bg-amber-100 text-amber-800 border-amber-300',
  },
  'Radiology / Imaging': {
    bg: 'bg-indigo-50',
    text: 'text-indigo-800',
    border: 'border-indigo-200',
    badge: 'bg-indigo-100 text-indigo-800 border-indigo-300',
  },
  'Surgical Consent Form': {
    bg: 'bg-purple-50',
    text: 'text-purple-800',
    border: 'border-purple-200',
    badge: 'bg-purple-100 text-purple-800 border-purple-300',
  },
  'Discharge Summary': {
    bg: 'bg-teal-50',
    text: 'text-teal-800',
    border: 'border-teal-200',
    badge: 'bg-teal-100 text-teal-800 border-teal-300',
  },
  'Prescription / Slip': {
    bg: 'bg-rose-50',
    text: 'text-rose-800',
    border: 'border-rose-200',
    badge: 'bg-rose-100 text-rose-800 border-rose-300',
  },
  'Other Medical Document': {
    bg: 'bg-slate-50',
    text: 'text-slate-800',
    border: 'border-slate-200',
    badge: 'bg-slate-100 text-slate-700 border-slate-300',
  },
};

// Generates an SVG data URL mimicking scanned paper documents / medical cards
export const generateMedicalDocumentSvg = (
  title: string,
  category: string,
  patientName: string,
  patientId: string,
  docNumber: string,
  lines: string[],
  accentColor: string = '#005f6b'
): string => {
  const svgString = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="100%" height="100%">
  <defs>
    <linearGradient id="paperGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fdfdfd" />
      <stop offset="100%" stop-color="#f8fafc" />
    </linearGradient>
    <filter id="shadow" x="-5%" y="-5%" width="110%" height="110%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000000" flood-opacity="0.08" />
    </filter>
  </defs>

  <!-- Paper background -->
  <rect x="20" y="20" width="560" height="760" rx="8" fill="url(#paperGrad)" stroke="#cbd5e1" stroke-width="2" filter="url(#shadow)" />
  
  <!-- Hospital Header Bar -->
  <rect x="20" y="20" width="560" height="75" rx="8" fill="${accentColor}" />
  <text x="50" y="55" font-family="system-ui, sans-serif" font-size="18" font-weight="bold" fill="#ffffff">ST. LUKE'S DISTRICT HOSPITAL • BAHMNI EMR</text>
  <text x="50" y="75" font-family="system-ui, sans-serif" font-size="11" fill="#e2e8f0">OFFICIAL CLINICAL &amp; PATIENT MEDICAL RECORD REPOSITORY</text>

  <!-- Watermark Stamp -->
  <g transform="translate(300, 420) rotate(-25)">
    <circle cx="0" cy="0" r="110" fill="none" stroke="#e2e8f0" stroke-width="4" stroke-dasharray="8 6" />
    <text x="0" y="-15" text-anchor="middle" font-family="monospace" font-size="18" font-weight="bold" fill="#cbd5e1" letter-spacing="4">VERIFIED RECORD</text>
    <text x="0" y="15" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" fill="#94a3b8">BAHMNI ARCHIVES</text>
    <text x="0" y="35" text-anchor="middle" font-family="monospace" font-size="10" fill="#94a3b8">${docNumber}</text>
  </g>

  <!-- Document Title & Badge -->
  <rect x="50" y="120" width="500" height="42" rx="6" fill="#f1f5f9" stroke="#e2e8f0" />
  <text x="65" y="146" font-family="system-ui, sans-serif" font-size="15" font-weight="bold" fill="#0f172a">${title}</text>
  
  <!-- Patient Identification Strip -->
  <rect x="50" y="178" width="500" height="65" rx="6" fill="#ffffff" stroke="#e2e8f0" />
  <text x="65" y="200" font-family="system-ui, sans-serif" font-size="11" font-weight="bold" fill="#64748b">PATIENT NAME</text>
  <text x="65" y="222" font-family="system-ui, sans-serif" font-size="14" font-weight="bold" fill="#0f172a">${patientName}</text>

  <text x="320" y="200" font-family="system-ui, sans-serif" font-size="11" font-weight="bold" fill="#64748b">HOSPITAL ID / MRN</text>
  <text x="320" y="222" font-family="monospace" font-size="14" font-weight="bold" fill="${accentColor}">${patientId}</text>

  <text x="440" y="200" font-family="system-ui, sans-serif" font-size="11" font-weight="bold" fill="#64748b">CATEGORY</text>
  <text x="440" y="222" font-family="system-ui, sans-serif" font-size="11" font-weight="bold" fill="#334155">${category}</text>

  <!-- Content Section -->
  <line x1="50" y1="260" x2="550" y2="260" stroke="#cbd5e1" stroke-width="1.5" />
  
  <!-- Render Lines -->
  ${lines
    .map(
      (line, idx) => `
    <text x="50" y="${300 + idx * 28}" font-family="system-ui, sans-serif" font-size="12" fill="#334155">${line}</text>
    <line x1="50" y1="${310 + idx * 28}" x2="550" y2="${310 + idx * 28}" stroke="#f1f5f9" stroke-width="1" />
  `
    )
    .join('')}

  <!-- Footer Attestation & Barcode -->
  <g transform="translate(50, 680)">
    <line x1="0" y1="0" x2="500" y2="0" stroke="#94a3b8" stroke-width="1" />
    <text x="0" y="25" font-family="system-ui, sans-serif" font-size="10" fill="#64748b">CLINICAL ATTESTATION: Digitized and securely archived into Bahmni Electronic Medical Records.</text>
    <text x="0" y="42" font-family="monospace" font-size="9" fill="#94a3b8">RECORD HASH: SHA256-${docNumber.replace(/[^a-zA-Z0-9]/g, '').slice(0, 16).toUpperCase()}</text>
    
    <!-- Simulated barcode -->
    <g transform="translate(370, 10)">
      <rect x="0" y="0" width="3" height="35" fill="#0f172a" />
      <rect x="6" y="0" width="1" height="35" fill="#0f172a" />
      <rect x="10" y="0" width="4" height="35" fill="#0f172a" />
      <rect x="18" y="0" width="2" height="35" fill="#0f172a" />
      <rect x="23" y="0" width="1" height="35" fill="#0f172a" />
      <rect x="27" y="0" width="5" height="35" fill="#0f172a" />
      <rect x="35" y="0" width="2" height="35" fill="#0f172a" />
      <rect x="40" y="0" width="3" height="35" fill="#0f172a" />
      <rect x="46" y="0" width="1" height="35" fill="#0f172a" />
      <rect x="50" y="0" width="4" height="35" fill="#0f172a" />
      <rect x="57" y="0" width="2" height="35" fill="#0f172a" />
      <rect x="62" y="0" width="3" height="35" fill="#0f172a" />
      <rect x="68" y="0" width="5" height="35" fill="#0f172a" />
      <rect x="76" y="0" width="1" height="35" fill="#0f172a" />
      <rect x="80" y="0" width="4" height="35" fill="#0f172a" />
      <rect x="88" y="0" width="2" height="35" fill="#0f172a" />
      <rect x="93" y="0" width="3" height="35" fill="#0f172a" />
      <rect x="99" y="0" width="1" height="35" fill="#0f172a" />
      <rect x="103" y="0" width="4" height="35" fill="#0f172a" />
    </g>
  </g>
</svg>
`.trim();

  return `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`;
};

export const INITIAL_SAMPLE_DOCUMENTS: PatientDocument[] = [
  {
    id: 'doc-001',
    patientId: 'GAN20340',
    patientName: 'Amina Khatun',
    title: 'National Health Insurance Scheme (NHIS) Biometric Card',
    category: 'Insurance / ID Card',
    fileType: 'image/jpeg',
    fileName: 'amina_nhis_card_scan.jpg',
    fileSize: '1.4 MB',
    uploadedDate: '2026-09-12 08:15',
    uploadedBy: 'Kwame Mensah, R.N.',
    notes: 'Front and reverse scan of active NHIS Biometric Card #GH-NHIS-8821903. Verified valid through December 2027.',
    tags: ['Insurance', 'NHIS', 'Biometric', 'Verified'],
    fileUrl: generateMedicalDocumentSvg(
      'NATIONAL HEALTH INSURANCE CARD (NHIS)',
      'Insurance / ID Card',
      'Amina Khatun',
      'GAN20340',
      'DOC-NHIS-8821903',
      [
        'Scheme Name: Ghana National Health Insurance Scheme (Madina Office)',
        'Policy ID: GH-NHIS-8821903-AK | Tier: Standard Outpatient & Inpatient',
        'Date of Issue: 15-JAN-2024 | Valid Until: 31-DEC-2027',
        'Covered Benefits: Primary Consultation, Essential Medications, Lab Diagnostic Panel',
        'Co-payment Status: Fully Exempt for Chronic Diabetic Care Protocols',
        'Holder Bio-Signature: Digital Fingerprint Matched on Intake'
      ],
      '#059669'
    ),
  },
  {
    id: 'doc-002',
    patientId: 'GAN20340',
    patientName: 'Amina Khatun',
    title: 'External Fasting Blood Glucose & HbA1c Pathology Slip',
    category: 'Lab / Pathology Report',
    fileType: 'application/pdf',
    fileName: 'external_hba1c_accra_labs.pdf',
    fileSize: '840 KB',
    uploadedDate: '2026-09-11 14:30',
    uploadedBy: 'Dr. Maya Sen, MD',
    notes: 'Outside laboratory report brought by patient from Accra Metropolitan Diagnostic Center. Glycated HbA1c elevated at 9.4%.',
    tags: ['Pathology', 'HbA1c', 'Diabetes', 'External'],
    fileUrl: generateMedicalDocumentSvg(
      'OUTSIDE LABORATORY REPORT • ACCRA METRO LABS',
      'Lab / Pathology Report',
      'Amina Khatun',
      'GAN20340',
      'DOC-LAB-99210-AM',
      [
        'Test Performed: Glycated Hemoglobin (HbA1c) & Fasting Plasma Glucose',
        'Specimen: Venous Fluoride Oxalate & EDTA Whole Blood (Collected 08:00 AM)',
        'Fasting Blood Sugar: 12.8 mmol/L [Normal Ref Range: 3.9 - 6.1 mmol/L] -> HIGH',
        'HbA1c Level: 9.4% [Non-diabetic Ref: 4.0 - 5.6% | Target: < 7.0%] -> VERY HIGH',
        'Serum Creatinine: 82 umol/L [Ref: 44 - 80 umol/L] -> Borderline',
        'Impression: Suboptimal glycemic control. Physician reviewed and noted in EMR.'
      ],
      '#d97706'
    ),
  },
  {
    id: 'doc-003',
    patientId: 'GAN20341',
    patientName: 'Marcus Adebayo',
    title: 'Previous Chest Radiography Report & Referral Letter',
    category: 'Clinical Note / Referral',
    fileType: 'application/pdf',
    fileName: 'marcus_polyclinic_referral_letter.pdf',
    fileSize: '1.8 MB',
    uploadedDate: '2026-09-10 12:45',
    uploadedBy: 'Dr. Joseph Kwesi, MBBS',
    notes: 'Referral letter from Sub-District Polyclinic indicating persistent unresolving right middle lobe consolidation despite oral Amoxicillin.',
    tags: ['Referral', 'Pneumonia', 'Pulmonology', 'Urgent'],
    fileUrl: generateMedicalDocumentSvg(
      'CLINICAL REFERRAL LETTER • SUB-DISTRICT HEALTH CTR',
      'Clinical Note / Referral',
      'Marcus Adebayo',
      'GAN20341',
      'DOC-REF-55410',
      [
        'Referring Physician: Dr. B. Boateng, Senior Medical Officer',
        'Reason for Referral: Unresolving high fever, pleuritic pain, rust-colored sputum',
        'Previous Treatment: Oral Amoxicillin 500mg TDS for 5 days without clinical recovery',
        'Clinical Request: Urgent inpatient admission, IV antibiotic escalation, Sputum GeneXpert',
        'Preliminary CXR Finding: Dense alveolar consolidation right lower/middle zone',
        'Transferred via ambulance to St. Luke’s Casualty Unit on 10-SEP-2026'
      ],
      '#0284c7'
    ),
  },
  {
    id: 'doc-004',
    patientId: 'GAN20342',
    patientName: 'Devi Sharma',
    title: 'Signed Surgical Informed Consent - Hip Hemiarthroplasty',
    category: 'Surgical Consent Form',
    fileType: 'image/jpeg',
    fileName: 'devi_surgical_consent_form_signed.jpg',
    fileSize: '2.1 MB',
    uploadedDate: '2026-09-08 16:00',
    uploadedBy: 'Dr. Maya Sen, MD',
    notes: 'Informed surgical consent signed by patient and witnessed by daughter. Explaining risks of anesthesia, bleeding, infection, and DVT prophylaxis.',
    tags: ['Consent', 'Surgical', 'Orthopedic', 'Legal'],
    fileUrl: generateMedicalDocumentSvg(
      'INFORMED CONSENT FOR SURGICAL PROCEDURE',
      'Surgical Consent Form',
      'Devi Sharma',
      'GAN20342',
      'DOC-OR-CONSENT-2026',
      [
        'Proposed Procedure: Right Femoral Neck Hemiarthroplasty (Austin Moore / Bipolar)',
        'Operating Surgeon: Dr. Maya Sen, MD | Anesthetist: Dr. S. Oduro',
        'Risks Discussed: Blood loss, deep vein thrombosis, wound infection, dislocation risk',
        'Anesthesia: Combined Spinal-Epidural Anesthesia (CSEA)',
        'Patient Affirmation: Confirmed comprehension in English & Twi. All questions resolved.',
        'Signatures: Patient (D. Sharma) [Signed] | Witness (Ananya Sharma) [Signed]'
      ],
      '#7c3aed'
    ),
  },
  {
    id: 'doc-005',
    patientId: 'GAN20343',
    patientName: 'Kavita Nair',
    title: '28-Week Obstetric Fetal Biometry Ultrasound Scan',
    category: 'Radiology / Imaging',
    fileType: 'image/png',
    fileName: 'kavita_28wk_obstetric_scan.png',
    fileSize: '3.2 MB',
    uploadedDate: '2026-09-12 08:30',
    uploadedBy: 'Kwame Mensah, R.N.',
    notes: 'External obstetric ultrasound scan demonstrating cephalic presentation, posterior placenta, adequate liquor volume (AFI 14 cm), and estimated fetal weight 1180g.',
    tags: ['Ultrasound', 'Obstetric', 'MCH', 'Fetal'],
    fileUrl: generateMedicalDocumentSvg(
      'OBSTETRIC ULTRASOUND BIOMETRY REPORT',
      'Radiology / Imaging',
      'Kavita Nair',
      'GAN20343',
      'DOC-US-OB-28WK',
      [
        'Gestational Age by LMP: 28 Weeks 2 Days | Presentation: Cephalic, Longitudinal',
        'Fetal Heart Rate: 144 bpm, regular rhythm | Fetal Movements: Active',
        'Biparietal Diameter (BPD): 72 mm | Femur Length (FL): 54 mm | AC: 238 mm',
        'Estimated Fetal Weight (Hadlock): 1,180 grams (+/- 140g) [50th Percentile]',
        'Placenta: Posterior, Grade I maturity, well clear of internal os (no praevia)',
        'Amniotic Fluid Index (AFI): 14.2 cm (Normal adequate volume). No gross anomaly seen.'
      ],
      '#4f46e5'
    ),
  },
  {
    id: 'doc-006',
    patientId: 'GAN20344',
    patientName: 'Samuel Osei',
    title: 'National Childhood Immunization Record Card (Under-Five)',
    category: 'Other Medical Document',
    fileType: 'image/jpeg',
    fileName: 'samuel_immunization_yellow_card.jpg',
    fileSize: '1.6 MB',
    uploadedDate: '2026-09-11 17:15',
    uploadedBy: 'Dr. Joseph Kwesi, MBBS',
    notes: 'Comprehensive Child Health Record Book scan. BCG, OPV 0-3, Pentavalent 1-3, PCV 1-3, Rotavirus 1-2, and Measles-Rubella 1 up to date.',
    tags: ['Pediatric', 'Immunization', 'EPI', 'Vaccine'],
    fileUrl: generateMedicalDocumentSvg(
      'CHILD HEALTH & IMMUNIZATION RECORD (EPI)',
      'Other Medical Document',
      'Samuel Osei',
      'GAN20344',
      'DOC-EPI-GH-2024',
      [
        'Ministry of Health Expanded Programme on Immunization (EPI)',
        'Birth Weight: 3.4 kg | Delivery: Spontaneous Vaginal Delivery at Health Post',
        'BCG & Oral Polio (Birth): Administered 10-MAY-2024 [Batch: BCG-4410]',
        'Penta 1, 2, 3 & PCV (6, 10, 14 wks): Fully completed with booster documentation',
        'Measles-Rubella Dose 1 (9 months): Administered on schedule',
        'Growth Surveillance: Weight-for-Age tracking between median and +1 SD'
      ],
      '#334155'
    ),
  },
];
