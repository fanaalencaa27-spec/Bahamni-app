import React, { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  Users,
  FileSpreadsheet,
  Download,
  Calendar,
  BedDouble,
  Pill,
  FlaskConical,
  CreditCard,
  Printer,
  PieChart as PieChartIcon,
  Stethoscope,
  Siren,
  Activity,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useHospital } from '../context/HospitalContext';

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
}

const EncounterCustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl border border-slate-700 text-xs space-y-1.5 min-w-[170px]">
        <div className="font-bold flex items-center gap-2 pb-1 border-b border-slate-800">
          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: data.color }} />
          <span>{data.name}</span>
        </div>
        <div className="flex justify-between items-center text-slate-300">
          <span>Encounter Volume:</span>
          <span className="font-mono font-bold text-white text-sm">{data.value}</span>
        </div>
        <div className="flex justify-between items-center text-slate-300">
          <span>Distribution Share:</span>
          <span className="font-mono font-bold text-emerald-400 text-sm">{data.percentage}%</span>
        </div>
        <div className="text-[10px] text-slate-400 pt-1 border-t border-slate-800/80 italic">
          {data.description}
        </div>
      </div>
    );
  }
  return null;
};

export const ReportsApp: React.FC = () => {
  const { patients, wards, invoices } = useHospital();
  const [reportRange, setReportRange] = useState<'today' | 'month' | 'quarter'>('month');
  const [activeDepartmentFilter, setActiveDepartmentFilter] = useState<'all' | 'OPD' | 'IPD' | 'Emergency'>('all');

  // Calculate real metrics from our hospital context
  const totalPatients = patients.length;
  const activeVisits = patients.filter((p) => p.activeVisit).length;

  // Flatten all encounters from all patients
  const allEncounters = patients.flatMap((p) => p.encounters || []);

  const totalLabTests = patients.reduce((acc, p) => acc + p.labOrders.length, 0);
  const abnormalLabTests = patients.reduce(
    (acc, p) => acc + p.labOrders.filter((o) => o.isAbnormal).length,
    0
  );
  const totalMedications = patients.reduce((acc, p) => acc + p.medications.length, 0);
  const totalRevenue = invoices
    .filter((i) => i.status === 'Paid')
    .reduce((acc, i) => acc + i.amountPaid, 0);

  // Ward occupancy
  const totalBeds = wards.reduce((acc, w) => acc + w.beds.length, 0);
  const occupiedBeds = wards.reduce(
    (acc, w) => acc + w.beds.filter((b) => b.status === 'Occupied').length,
    0
  );
  const bedOccupancyRate = Math.round((occupiedBeds / (totalBeds || 1)) * 100);

  // Disease frequency tally
  const diagnosisCounts: Record<string, number> = {};
  patients.forEach((p) => {
    p.diagnoses.forEach((d) => {
      const name = d.diagnosisName || d.name;
      diagnosisCounts[name] = (diagnosisCounts[name] || 0) + 1;
    });
  });

  const sortedDiagnoses = Object.entries(diagnosisCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const maxDiagCount = Math.max(...sortedDiagnoses.map((d) => d.count), 1);

  // Gender breakdown
  const maleCount = patients.filter((p) => p.gender === 'Male').length;
  const femaleCount = patients.filter((p) => p.gender === 'Female').length;

  // ==========================================
  // DEPARTMENT ENCOUNTER DISTRIBUTION LOGIC
  // ==========================================
  const opdEncounters = allEncounters.filter((e) => e.encounterType === 'OPD');
  const ipdEncounters = allEncounters.filter((e) => e.encounterType === 'IPD');
  const emergencyEncounters = allEncounters.filter((e) => e.encounterType === 'Emergency');

  const totalDeptEncounters = opdEncounters.length + ipdEncounters.length + emergencyEncounters.length;

  const opdPct = totalDeptEncounters > 0 ? Number(((opdEncounters.length / totalDeptEncounters) * 100).toFixed(1)) : 0;
  const ipdPct = totalDeptEncounters > 0 ? Number(((ipdEncounters.length / totalDeptEncounters) * 100).toFixed(1)) : 0;
  const emergencyPct = totalDeptEncounters > 0 ? Number(((emergencyEncounters.length / totalDeptEncounters) * 100).toFixed(1)) : 0;

  const departmentData = [
    {
      name: 'Outpatient (OPD)',
      shortName: 'OPD',
      value: opdEncounters.length,
      percentage: opdPct,
      color: '#0d9488', // Teal
      textColor: 'text-teal-700',
      badgeBg: 'bg-teal-50 text-teal-800 border-teal-200',
      lightBg: 'bg-teal-500/10',
      description: 'General & specialized ambulatory clinic consultations',
      icon: Stethoscope,
      clinics: 'General OPD, Diabetic Clinic, Antenatal Care (ANC), Pediatrics',
    },
    {
      name: 'Inpatient (IPD)',
      shortName: 'IPD',
      value: ipdEncounters.length,
      percentage: ipdPct,
      color: '#6366f1', // Indigo
      textColor: 'text-indigo-700',
      badgeBg: 'bg-indigo-50 text-indigo-800 border-indigo-200',
      lightBg: 'bg-indigo-500/10',
      description: 'Ward admissions, inpatient surveillance & post-operative care',
      icon: BedDouble,
      clinics: 'General Male Ward, General Female Ward, ICU, Maternity',
    },
    {
      name: 'Emergency',
      shortName: 'Emergency',
      value: emergencyEncounters.length,
      percentage: emergencyPct,
      color: '#f43f5e', // Rose
      textColor: 'text-rose-700',
      badgeBg: 'bg-rose-50 text-rose-800 border-rose-200',
      lightBg: 'bg-rose-500/10',
      description: 'Casualty triage, acute trauma, and critical resuscitation',
      icon: Siren,
      clinics: 'Casualty Triage, Trauma Resuscitation, Pediatric Acute Bay',
    },
  ];

  const filteredEncountersList = activeDepartmentFilter === 'all'
    ? allEncounters
    : allEncounters.filter((e) => e.encounterType === activeDepartmentFilter);

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-[#005f6b] flex items-center justify-center font-bold">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 leading-tight">
                Bahmni Clinical Analytics & HMIS Reports
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800 border border-teal-300">
                MOH / DHIS2 Compliant
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Hospital morbidity surveillance, OPD/IPD utilization, department encounter patterns, and fiscal throughput
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
            {(['today', 'month', 'quarter'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setReportRange(r)}
                className={`px-3 py-1 rounded capitalize font-semibold transition ${
                  reportRange === r
                    ? 'bg-white text-[#005f6b] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <button
            onClick={() => window.print()}
            className="px-3 py-1.5 bg-[#005f6b] hover:bg-[#004e58] text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Total Encounters</span>
            <Activity className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">{totalDeptEncounters}</div>
          <div className="text-[11px] text-teal-700 mt-1 font-medium">
            Across OPD, IPD & Emergency
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">IPD Bed Occupancy</span>
            <BedDouble className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">{bedOccupancyRate}%</div>
          <div className="text-[11px] text-slate-500 mt-1">
            {occupiedBeds} of {totalBeds} beds occupied
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Diagnostic Lab Tests</span>
            <FlaskConical className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">{totalLabTests}</div>
          <div className="text-[11px] text-rose-600 mt-1 font-medium">
            {abnormalLabTests} abnormal critical results
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Hospital Revenue Collected</span>
            <CreditCard className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-700 font-mono">GH₵ {totalRevenue}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            {invoices.filter((i) => i.status === 'Paid').length} invoices settled
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* FEATURED: DEPARTMENT ENCOUNTER PERCENTAGE PIE CHART SECTION */}
      {/* ========================================================= */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
                <PieChartIcon className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-bold text-slate-900">
                Patient Encounters Distribution by Department
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800 border border-teal-300">
                OPD • IPD • Emergency
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Percentage distribution of clinical encounters across Outpatient Clinics (OPD), Inpatient Wards (IPD), and Emergency Triage
            </p>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className="font-semibold text-slate-700 font-mono">{totalDeptEncounters}</span> Total Encounters Recorded
          </div>
        </div>

        {/* Visual Content Grid: Pie Chart on Left + Department Cards on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: Recharts Pie Chart (5 columns) */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center bg-slate-50/70 p-4 rounded-xl border border-slate-100">
            <div className="w-full h-64 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={departmentData}
                    dataKey="value"
                    nameKey="shortName"
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={96}
                    paddingAngle={4}
                    label={({ shortName, percentage }) => `${shortName} ${percentage}%`}
                    labelLine={{ stroke: '#94a3b8', strokeWidth: 1 }}
                  >
                    {departmentData.map((entry, index) => (
                      <Cell
                        key={`dept-cell-${index}`}
                        fill={entry.color}
                        stroke="#ffffff"
                        strokeWidth={2.5}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<EncounterCustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>

              {/* Donut Hole Center Stat */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-extrabold text-slate-900 font-mono">
                  {totalDeptEncounters}
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  Encounters
                </span>
              </div>
            </div>

            {/* Quick Legend Pills */}
            <div className="flex items-center justify-center gap-3 mt-2 flex-wrap text-xs">
              {departmentData.map((d) => (
                <div
                  key={d.shortName}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-200 shadow-2xs font-medium text-slate-700"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: d.color }}
                  />
                  <span>{d.shortName}:</span>
                  <span className="font-bold font-mono" style={{ color: d.color }}>
                    {d.percentage}%
                  </span>
                  <span className="text-slate-400 text-[11px]">({d.value})</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Detailed Department Breakdown Cards (7 columns) */}
          <div className="lg:col-span-7 space-y-3">
            {departmentData.map((dept) => {
              const Icon = dept.icon;
              return (
                <div
                  key={dept.shortName}
                  className={`p-3.5 rounded-xl border transition hover:shadow-xs bg-white ${
                    activeDepartmentFilter === dept.shortName
                      ? 'ring-2 ring-teal-500 border-teal-300'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `${dept.color}15`, color: dept.color }}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-900">{dept.name}</h3>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${dept.badgeBg}`}
                          >
                            {dept.percentage}% Share
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">{dept.description}</p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-lg font-bold font-mono text-slate-900">
                        {dept.value} <span className="text-xs font-normal text-slate-400">encounters</span>
                      </div>
                    </div>
                  </div>

                  {/* Horizontal Ratio Bar */}
                  <div className="mt-3 space-y-1">
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${dept.percentage}%`, backgroundColor: dept.color }}
                      />
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-slate-400 pt-0.5">
                      <span>Services: {dept.clinics}</span>
                      <span className="font-semibold text-slate-600">{dept.value} of {totalDeptEncounters}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Filterable Encounters Log Preview */}
        <div className="pt-2 border-t border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-700">Encounter Log Audit Trail:</span>
              <div className="flex items-center gap-1 text-[11px]">
                {(['all', 'OPD', 'IPD', 'Emergency'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setActiveDepartmentFilter(filter)}
                    className={`px-2.5 py-0.5 rounded-md font-semibold transition cursor-pointer ${
                      activeDepartmentFilter === filter
                        ? 'bg-slate-900 text-white shadow-2xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {filter === 'all' ? `All (${allEncounters.length})` : `${filter} (${allEncounters.filter((e) => e.encounterType === filter).length})`}
                  </button>
                ))}
              </div>
            </div>
            <span className="text-[11px] text-slate-400">Synchronized live with clinical consultations</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-2 px-3">Patient</th>
                  <th className="py-2 px-3">Department</th>
                  <th className="py-2 px-3">Service Location</th>
                  <th className="py-2 px-3">Attending Clinician</th>
                  <th className="py-2 px-3">Date / Time</th>
                  <th className="py-2 px-3">Chief Complaint</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEncountersList.slice(0, 5).map((enc) => (
                  <tr key={enc.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-slate-900">{enc.patientName}</div>
                      <div className="font-mono text-[10px] text-teal-800">{enc.patientId}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          enc.encounterType === 'OPD'
                            ? 'bg-teal-100 text-teal-800'
                            : enc.encounterType === 'IPD'
                            ? 'bg-indigo-100 text-indigo-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {enc.encounterType}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">{enc.department}</td>
                    <td className="py-2.5 px-3 text-slate-600">{enc.provider}</td>
                    <td className="py-2.5 px-3 text-slate-500 font-mono text-[11px]">{enc.encounterDate}</td>
                    <td className="py-2.5 px-3 text-slate-600 max-w-xs truncate">{enc.chiefComplaint || 'Routine medical encounter'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Grid: Morbidity Disease Patterns + Demographics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Morbidity Patterns Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Top Morbidity & Disease Conditions</h2>
              <p className="text-xs text-slate-500">ICD-10 clinical diagnosis surveillance from active encounters</p>
            </div>
            <span className="text-xs font-bold text-teal-800 bg-teal-50 px-2 py-1 rounded">
              Epidemiology Surveillance
            </span>
          </div>

          <div className="space-y-3 pt-1">
            {sortedDiagnoses.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">No diagnoses recorded yet.</div>
            ) : (
              sortedDiagnoses.map((item) => {
                const percentage = Math.round((item.count / maxDiagCount) * 100);
                return (
                  <div key={item.name} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span>{item.name}</span>
                      <span className="font-mono text-teal-800">{item.count} Cases</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-teal-600 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Demographics & Service Utilization */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900">Patient Demographics</h2>
            <p className="text-xs text-slate-500">Registered population breakdown</p>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <span className="text-slate-600 block mb-1 font-semibold">Gender Distribution</span>
              <div className="flex h-4 rounded-full overflow-hidden text-[10px] font-bold text-white">
                <div
                  style={{ width: `${Math.round((femaleCount / totalPatients) * 100)}%` }}
                  className="bg-purple-600 flex items-center justify-center"
                >
                  F {Math.round((femaleCount / totalPatients) * 100)}%
                </div>
                <div
                  style={{ width: `${Math.round((maleCount / totalPatients) * 100)}%` }}
                  className="bg-sky-600 flex items-center justify-center"
                >
                  M {Math.round((maleCount / totalPatients) * 100)}%
                </div>
              </div>
              <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                <span>Female: {femaleCount}</span>
                <span>Male: {maleCount}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <span className="text-slate-600 block font-semibold">Department Breakdown</span>
              <div className="flex justify-between text-slate-700 py-1 border-b border-slate-50">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-teal-600" />
                  Outpatient (OPD):
                </span>
                <span className="font-mono font-bold text-teal-800">
                  {opdEncounters.length} ({opdPct}%)
                </span>
              </div>
              <div className="flex justify-between text-slate-700 py-1 border-b border-slate-50">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-600" />
                  Inpatient (IPD):
                </span>
                <span className="font-mono font-bold text-indigo-800">
                  {ipdEncounters.length} ({ipdPct}%)
                </span>
              </div>
              <div className="flex justify-between text-slate-700 py-1 border-b border-slate-50">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  Emergency:
                </span>
                <span className="font-mono font-bold text-rose-800">
                  {emergencyEncounters.length} ({emergencyPct}%)
                </span>
              </div>
              <div className="flex justify-between text-slate-700 py-1">
                <span>Prescriptions Dispensed:</span>
                <span className="font-mono font-bold">{totalMedications}</span>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-[11px] text-slate-600">
              Data synchronized from OpenMRS Core, OpenELIS LIMS, and Bahmni Clinical Modules. Ready for MOH aggregate export.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
