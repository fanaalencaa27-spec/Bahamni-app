import React from 'react';
import {
  UserPlus,
  Stethoscope,
  FlaskConical,
  Pill,
  BedDouble,
  Calendar,
  CreditCard,
  Scan,
  BarChart3,
  Upload,
  FileCode,
  ArrowRight,
  Clock,
  AlertCircle,
  CheckCircle2,
  Users,
  Activity,
  HeartPulse,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import { AppId } from '../types';

interface AppCardProps {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeText?: string;
  badgeCount?: number;
  badgeColor?: string;
  colorScheme: {
    bg: string;
    border: string;
    iconBg: string;
    iconColor: string;
    hoverBorder: string;
  };
  onClick: () => void;
}

const AppCard: React.FC<AppCardProps> = ({
  id,
  title,
  subtitle,
  description,
  icon: Icon,
  badgeText,
  badgeCount,
  badgeColor = 'bg-amber-100 text-amber-800 border-amber-300',
  colorScheme,
  onClick,
}) => {
  return (
    <div
      id={id}
      onClick={onClick}
      className={`group relative bg-white rounded-xl border ${colorScheme.border} ${colorScheme.hoverBorder} p-5 shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between`}
    >
      <div>
        <div className="flex items-start justify-between mb-3">
          <div className={`w-12 h-12 rounded-lg ${colorScheme.iconBg} ${colorScheme.iconColor} flex items-center justify-center transition-transform group-hover:scale-105`}>
            <Icon className="w-6 h-6" />
          </div>
          {badgeCount !== undefined && badgeCount > 0 ? (
            <span className={`px-2 py-0.5 text-xs font-bold rounded-full border ${badgeColor}`}>
              {badgeCount} {badgeText || 'Pending'}
            </span>
          ) : badgeText ? (
            <span className="px-2 py-0.5 text-[11px] font-medium rounded-full bg-slate-100 text-slate-600 border border-slate-200">
              {badgeText}
            </span>
          ) : null}
        </div>

        <div className="space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {subtitle}
          </div>
          <h3 className="text-base font-bold text-slate-800 group-hover:text-[#005f6b] transition-colors">
            {title}
          </h3>
          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {description}
          </p>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#005f6b] group-hover:translate-x-0.5 transition-transform">
        <span>Launch Module</span>
        <ArrowRight className="w-4 h-4" />
      </div>
    </div>
  );
};

export const AppLauncher: React.FC = () => {
  const {
    setActiveApp,
    quickStats,
    patients,
    setActivePatientId,
    setSummaryPatientModalId,
    currentLocation,
  } = useHospital();

  const activeOpdPatients = patients.filter(
    (p) => p.activeVisit?.type === 'OPD' && p.activeVisit.status === 'Active'
  );

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Welcome & Facility Header */}
      <div className="bg-gradient-to-r from-[#005f6b] to-[#00838f] text-white rounded-2xl p-6 md:p-8 shadow-sm relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-medium mb-3 backdrop-blur-xs">
            <HeartPulse className="w-3.5 h-3.5 text-teal-200" />
            <span>Facility Active: {currentLocation.name}</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            Bahmni Hospital Apps Suite
          </h1>
          <p className="mt-2 text-sm md:text-base text-teal-100/90 leading-relaxed">
            Integrated open-source Hospital Management & Electronic Medical Records. Seamlessly coordinate patient care across registration, doctor consultations, diagnostic labs, dispensary, and inpatient wards.
          </p>
        </div>

        {/* Decorative background pulse graphic */}
        <div className="absolute right-[-20px] bottom-[-30px] opacity-10 pointer-events-none hidden md:block">
          <Activity className="w-80 h-80 text-white" />
        </div>
      </div>

      {/* Quick Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-teal-50 text-[#005f6b] flex items-center justify-center shrink-0">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-slate-900 leading-none">
              {quickStats.opdQueueCount}
            </div>
            <div className="text-[11px] text-slate-500 font-medium mt-1">OPD Queue</div>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-slate-900 leading-none">
              {quickStats.pendingLabCount}
            </div>
            <div className="text-[11px] text-slate-500 font-medium mt-1">Pending Labs</div>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center shrink-0">
            <Pill className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-slate-900 leading-none">
              {quickStats.pendingPharmCount}
            </div>
            <div className="text-[11px] text-slate-500 font-medium mt-1">To Dispense</div>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
            <BedDouble className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-slate-900 leading-none">
              {quickStats.occupiedBedsCount}/{quickStats.totalBedsCount}
            </div>
            <div className="text-[11px] text-slate-500 font-medium mt-1">Beds Occupied</div>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-slate-900 leading-none">
              {quickStats.todayAppointmentsCount}
            </div>
            <div className="text-[11px] text-slate-500 font-medium mt-1">Appointments</div>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-slate-900 leading-none">
              {quickStats.pendingBillsCount}
            </div>
            <div className="text-[11px] text-slate-500 font-medium mt-1">Pending Bills</div>
          </div>
        </div>
      </div>

      {/* Main Apps Grid */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Hospital Apps Directory</h2>
            <p className="text-xs text-slate-500">Select any department module to proceed with workflow</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AppCard
            id="tile-app-registration"
            title="Registration"
            subtitle="Patient Intake & Demographics"
            description="Register new patients with ID generation, capture demographics, relationships, and start OPD or emergency visits."
            icon={UserPlus}
            badgeText="Intake Desk"
            colorScheme={{
              bg: 'bg-teal-50/50',
              border: 'border-slate-200',
              iconBg: 'bg-teal-50',
              iconColor: 'text-[#005f6b]',
              hoverBorder: 'hover:border-teal-500',
            }}
            onClick={() => setActiveApp('registration')}
          />

          <AppCard
            id="tile-app-clinical"
            title="Clinical Consultation"
            subtitle="Physician & Nurse Dashboard"
            description="Patient queue, recording vitals, chief complaints, ICD-10 diagnoses, e-prescriptions, lab orders, and disposition."
            icon={Stethoscope}
            badgeCount={quickStats.opdQueueCount}
            badgeText="Waiting"
            badgeColor="bg-teal-100 text-teal-800 border-teal-300"
            colorScheme={{
              bg: 'bg-cyan-50/50',
              border: 'border-slate-200',
              iconBg: 'bg-cyan-50',
              iconColor: 'text-cyan-700',
              hoverBorder: 'hover:border-cyan-500',
            }}
            onClick={() => setActiveApp('clinical')}
          />

          <AppCard
            id="tile-app-laboratory"
            title="OpenELIS Laboratory"
            subtitle="Diagnostics & Specimen Workflow"
            description="Track specimen collection, process test orders (Hematology, Biochemistry, Microbiology), enter and verify lab results."
            icon={FlaskConical}
            badgeCount={quickStats.pendingLabCount}
            badgeText="Pending"
            badgeColor="bg-amber-100 text-amber-800 border-amber-300"
            colorScheme={{
              bg: 'bg-amber-50/50',
              border: 'border-slate-200',
              iconBg: 'bg-amber-50',
              iconColor: 'text-amber-700',
              hoverBorder: 'hover:border-amber-500',
            }}
            onClick={() => setActiveApp('laboratory')}
          />

          <AppCard
            id="tile-app-pharmacy"
            title="Pharmacy & Dispensary"
            subtitle="Medication Fulfillment & Stock"
            description="Dispense electronic prescriptions, check inventory stock availability, verify dosage schedules, and generate patient dosage labels."
            icon={Pill}
            badgeCount={quickStats.pendingPharmCount}
            badgeText="Orders"
            badgeColor="bg-rose-100 text-rose-800 border-rose-300"
            colorScheme={{
              bg: 'bg-rose-50/50',
              border: 'border-slate-200',
              iconBg: 'bg-rose-50',
              iconColor: 'text-rose-700',
              hoverBorder: 'hover:border-rose-500',
            }}
            onClick={() => setActiveApp('pharmacy')}
          />

          <AppCard
            id="tile-app-inpatient"
            title="Inpatient Management (IPD)"
            subtitle="Ward Beds & Patient Census"
            description="Visual bed map across Male, Female, Pediatric, and ICU wards. Manage admissions, bed transfers, ward rounds, and discharges."
            icon={BedDouble}
            badgeText={`${quickStats.occupiedBedsCount}/${quickStats.totalBedsCount} Occupied`}
            colorScheme={{
              bg: 'bg-indigo-50/50',
              border: 'border-slate-200',
              iconBg: 'bg-indigo-50',
              iconColor: 'text-indigo-700',
              hoverBorder: 'hover:border-indigo-500',
            }}
            onClick={() => setActiveApp('inpatient')}
          />

          <AppCard
            id="tile-app-appointments"
            title="Appointments Scheduling"
            subtitle="Clinics & Provider Rosters"
            description="Schedule outpatient consultations, specialty clinics, manage daily time slots, and process walk-in patient arrivals."
            icon={Calendar}
            badgeCount={quickStats.todayAppointmentsCount}
            badgeText="Today"
            badgeColor="bg-purple-100 text-purple-800 border-purple-300"
            colorScheme={{
              bg: 'bg-purple-50/50',
              border: 'border-slate-200',
              iconBg: 'bg-purple-50',
              iconColor: 'text-purple-700',
              hoverBorder: 'hover:border-purple-500',
            }}
            onClick={() => setActiveApp('appointments')}
          />

          <AppCard
            id="tile-app-billing"
            title="Billing & Cashier"
            subtitle="Invoicing & Revenue Cycle"
            description="Itemized invoices for consultations, diagnostic tests, medications, and ward bed days with cash, mobile money, and NHIS settlement."
            icon={CreditCard}
            badgeCount={quickStats.pendingBillsCount}
            badgeText="Unpaid"
            badgeColor="bg-orange-100 text-orange-800 border-orange-300"
            colorScheme={{
              bg: 'bg-emerald-50/50',
              border: 'border-slate-200',
              iconBg: 'bg-emerald-50',
              iconColor: 'text-emerald-700',
              hoverBorder: 'hover:border-emerald-500',
            }}
            onClick={() => setActiveApp('billing')}
          />

          <AppCard
            id="tile-app-radiology"
            title="Radiology & PACS"
            subtitle="Medical Imaging Suite"
            description="Order X-Rays, Ultrasounds, and CT scans. View simulated high-fidelity DICOM imagery with zoom/contrast tools and report impressions."
            icon={Scan}
            badgeText="Imaging"
            colorScheme={{
              bg: 'bg-sky-50/50',
              border: 'border-slate-200',
              iconBg: 'bg-sky-50',
              iconColor: 'text-sky-700',
              hoverBorder: 'hover:border-sky-500',
            }}
            onClick={() => setActiveApp('radiology')}
          />

          <AppCard
            id="tile-app-reports"
            title="Surveillance & Reports"
            subtitle="Hospital Clinical Analytics"
            description="Epidemiological trends, top diagnoses (ICD-10 breakdown), bed turnover ratios, laboratory volumes, and department KPIs."
            icon={BarChart3}
            badgeText="Analytics"
            colorScheme={{
              bg: 'bg-slate-50',
              border: 'border-slate-200',
              iconBg: 'bg-slate-100',
              iconColor: 'text-slate-700',
              hoverBorder: 'hover:border-slate-400',
            }}
            onClick={() => setActiveApp('reports')}
          />

          <AppCard
            id="tile-app-uploads"
            title="Patient Documents"
            subtitle="Document Management & Uploads"
            description="Digitize external records, upload scanned pathology sheets, surgical consent forms, NHIS insurance cards, and outside clinical imaging."
            icon={Upload}
            badgeCount={quickStats.uploadedDocsCount}
            badgeText="Archived"
            badgeColor="bg-teal-100 text-teal-800 border-teal-300"
            colorScheme={{
              bg: 'bg-teal-50/50',
              border: 'border-slate-200',
              iconBg: 'bg-teal-50',
              iconColor: 'text-[#005f6b]',
              hoverBorder: 'hover:border-teal-500',
            }}
            onClick={() => setActiveApp('uploads')}
          />

          <AppCard
            id="tile-app-coder"
            title="Clinical Coder"
            subtitle="ICD-10 & Diagnosis Mapping"
            description="Health Information Management (HIM) workspace for WHO ICD-10 coding, ICD-10-PCS procedures, DRG case-mix, and physician queries."
            icon={FileCode}
            badgeCount={quickStats.pendingCodingCount}
            badgeText="To Code"
            badgeColor="bg-rose-100 text-rose-800 border-rose-300"
            colorScheme={{
              bg: 'bg-indigo-50/50',
              border: 'border-slate-200',
              iconBg: 'bg-indigo-50',
              iconColor: 'text-indigo-700',
              hoverBorder: 'hover:border-indigo-500',
            }}
            onClick={() => setActiveApp('coder')}
          />
        </div>
      </section>

      {/* Active OPD Consultation Queue Preview */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <Clock className="w-4 h-4 text-teal-600" />
              Active Outpatient (OPD) Queue
            </h3>
            <p className="text-xs text-slate-500">
              Patients currently waiting or under consultation in General OPD & Triage
            </p>
          </div>
          <button
            onClick={() => setActiveApp('clinical')}
            className="text-xs font-semibold text-[#005f6b] hover:text-[#004e58] flex items-center gap-1"
          >
            <span>Open Clinical Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {activeOpdPatients.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            No patients currently in the OPD waiting queue.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Patient ID</th>
                  <th className="py-2.5 px-3">Name</th>
                  <th className="py-2.5 px-3">Age / Gender</th>
                  <th className="py-2.5 px-3">Chief Complaint</th>
                  <th className="py-2.5 px-3">Attending</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {activeOpdPatients.map((p) => (
                  <tr key={p.id} className="hover:bg-teal-50/40 transition">
                    <td className="py-2.5 px-3 font-mono font-bold text-teal-800">{p.id}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">
                      {p.givenName} {p.familyName}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500">
                      {p.age} yrs • {p.gender}
                    </td>
                    <td className="py-2.5 px-3 max-w-xs truncate text-slate-600">
                      {p.activeVisit?.chiefComplaint || 'Consultation'}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">{p.activeVisit?.attendingDoctor}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800 border border-teal-300">
                        In Queue
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right space-x-2">
                      <button
                        onClick={() => {
                          setActivePatientId(p.id);
                          setActiveApp('clinical');
                        }}
                        className="px-2.5 py-1 bg-[#005f6b] hover:bg-[#004e58] text-white rounded text-xs font-semibold transition"
                      >
                        Consult
                      </button>
                      <button
                        onClick={() => setSummaryPatientModalId(p.id)}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-medium transition"
                      >
                        EMR Chart
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
