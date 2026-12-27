import React, { useState } from 'react';
import {
  Stethoscope,
  HeartPulse,
  Pill,
  FlaskConical,
  Scan,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Plus,
  ArrowRight,
  User,
  Activity,
  BedDouble,
  LogOut,
  FileText,
  Search,
  Check,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import { ICD10_DATABASE, FORMULARY_DRUGS, LAB_CATALOG } from '../data/mockData';
import { Vitals, Patient } from '../types';

export const ClinicalApp: React.FC = () => {
  const {
    patients,
    activePatientId,
    setActivePatientId,
    selectedPatient,
    recordVitals,
    addDiagnosis,
    addMedication,
    addLabOrder,
    addRadiologyOrder,
    endVisit,
    admitToBed,
    wards,
    setSummaryPatientModalId,
    currentUser,
  } = useHospital();

  const [clinicalTab, setClinicalTab] = useState<'vitals' | 'consultation' | 'medications' | 'orders' | 'disposition'>('consultation');
  
  // Vitals form
  const [newVitals, setNewVitals] = useState<Vitals>({
    date: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
    temperature: 37.0,
    pulse: 76,
    respiratoryRate: 18,
    bloodPressureSystolic: 120,
    bloodPressureDiastolic: 80,
    oxygenSaturation: 98,
    weight: 65,
    height: 165,
  });
  const [showVitalsModal, setShowVitalsModal] = useState(false);

  // Diagnosis form
  const [icdSearch, setIcdSearch] = useState('');
  const [diagStatus, setDiagStatus] = useState<'Presumed' | 'Confirmed'>('Confirmed');

  // Medication form
  const [selectedDrug, setSelectedDrug] = useState(FORMULARY_DRUGS[0].name);
  const [medDose, setMedDose] = useState('500mg');
  const [medRoute, setMedRoute] = useState<'Oral' | 'IV' | 'IM' | 'Topical' | 'Inhalation'>('Oral');
  const [medFrequency, setMedFrequency] = useState('TDS (Thrice daily)');
  const [medDuration, setMedDuration] = useState('5 days');
  const [medInstructions, setMedInstructions] = useState('Take after meals with water.');

  // Lab order form
  const [selectedLabTest, setSelectedLabTest] = useState(LAB_CATALOG[0].testName);

  // Radiology order form
  const [radModality, setRadModality] = useState<'X-Ray' | 'Ultrasound' | 'CT Scan'>('X-Ray');
  const [radBodyPart, setRadBodyPart] = useState('Chest PA View');
  const [radIndication, setRadIndication] = useState('');

  // Clinical Notes & Chief Complaint
  const [clinicalNotesText, setClinicalNotesText] = useState('');
  const [notesSavedAlert, setNotesSavedAlert] = useState(false);

  // Ward Admission modal
  const [showAdmitModal, setShowAdmitModal] = useState(false);
  const [selectedWardId, setSelectedWardId] = useState(wards[0]?.id || '');
  const [selectedBedNumber, setSelectedBedNumber] = useState('');

  const currentPatient = selectedPatient || patients[0];

  const filteredIcd = ICD10_DATABASE.filter(
    (item) =>
      item.name.toLowerCase().includes(icdSearch.toLowerCase()) ||
      item.code.toLowerCase().includes(icdSearch.toLowerCase())
  );

  const handleSaveVitals = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPatient) return;
    const bmi = +(newVitals.weight / Math.pow(newVitals.height / 100, 2)).toFixed(1);
    recordVitals(currentPatient.id, {
      ...newVitals,
      bmi,
      date: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
    });
    setShowVitalsModal(false);
  };

  const handleAddDiagnosis = (item: { code: string; name: string }) => {
    if (!currentPatient) return;
    addDiagnosis(currentPatient.id, {
      code: item.code,
      name: item.name,
      status: diagStatus,
    });
    setIcdSearch('');
  };

  const handleAddMedication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPatient) return;
    addMedication(currentPatient.id, {
      drugName: selectedDrug,
      dose: medDose,
      route: medRoute,
      frequency: medFrequency,
      duration: medDuration,
      instructions: medInstructions,
    });
  };

  const handleAddLab = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPatient) return;
    const catalogItem = LAB_CATALOG.find((l) => l.testName === selectedLabTest);
    if (!catalogItem) return;
    addLabOrder(currentPatient.id, catalogItem.testName, catalogItem.category, catalogItem.sampleType);
  };

  const handleAddRadiology = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPatient) return;
    addRadiologyOrder(currentPatient.id, radModality, radBodyPart, radIndication || 'Clinical assessment');
    setRadIndication('');
  };

  const handleSaveNotes = () => {
    setNotesSavedAlert(true);
    setTimeout(() => setNotesSavedAlert(false), 2500);
  };

  const latestVitals = currentPatient?.vitalsHistory?.[0];

  const availableBeds = wards
    .find((w) => w.id === selectedWardId)
    ?.beds.filter((b) => b.status === 'Available') || [];

  return (
    <div className="p-3 md:p-6 max-w-7xl mx-auto space-y-4">
      {/* Top Patient Queue Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-xs">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#005f6b]" />
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Encounter Queue / Patient Roster
            </span>
          </div>
          <span className="text-[11px] text-slate-500">
            {patients.filter((p) => p.activeVisit?.status === 'Active').length} Active Visits
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {patients.map((p) => {
            const isSelected = p.id === currentPatient?.id;
            const hasVisit = p.activeVisit?.status === 'Active';
            return (
              <button
                key={p.id}
                onClick={() => setActivePatientId(p.id)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-left shrink-0 transition ${
                  isSelected
                    ? 'bg-[#005f6b] text-white border-[#005f6b] shadow-xs'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-teal-100 text-[#005f6b]'
                  }`}
                >
                  {p.givenName[0]}
                </div>
                <div>
                  <div className="text-xs font-bold leading-tight truncate max-w-[120px]">
                    {p.givenName} {p.familyName}
                  </div>
                  <div className={`text-[10px] ${isSelected ? 'text-teal-100' : 'text-slate-500'} flex items-center gap-1`}>
                    <span>{p.id}</span>
                    <span>•</span>
                    <span>{p.gender[0]}/{p.age}</span>
                    {hasVisit && (
                      <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-emerald-300' : 'bg-emerald-500'}`} />
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {currentPatient ? (
        <div className="space-y-4">
          {/* Patient Header Banner */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-200 text-[#005f6b] flex items-center justify-center font-bold text-lg shrink-0">
                  {currentPatient.givenName[0]}{currentPatient.familyName[0]}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-slate-900">
                      {currentPatient.givenName} {currentPatient.familyName}
                    </h2>
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-teal-50 text-[#005f6b] border border-teal-200">
                      {currentPatient.id}
                    </span>
                    <span className="text-xs text-slate-600 font-medium">
                      {currentPatient.gender}, {currentPatient.age} yrs ({currentPatient.birthDate})
                    </span>
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {currentPatient.bloodGroup}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
                    <span>{currentPatient.village}, {currentPatient.district}</span>
                    <span>•</span>
                    <span>{currentPatient.phone || 'No phone'}</span>
                    {currentPatient.assignedBed && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 font-medium text-[11px]">
                        <BedDouble className="w-3 h-3" />
                        {currentPatient.assignedBed.wardName} (Bed {currentPatient.assignedBed.bedNumber})
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Patient Allergies & Quick Actions */}
              <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
                {currentPatient.allergies.length > 0 ? (
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                    <span>Allergies: {currentPatient.allergies.join(', ')}</span>
                  </div>
                ) : (
                  <div className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
                    No Known Drug Allergies (NKDA)
                  </div>
                )}

                <button
                  onClick={() => setSummaryPatientModalId(currentPatient.id)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition"
                >
                  Full EMR Chart
                </button>

                {!currentPatient.assignedBed && (
                  <button
                    onClick={() => {
                      setSelectedWardId(wards[0]?.id || '');
                      setShowAdmitModal(true);
                    }}
                    className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-semibold transition flex items-center gap-1"
                  >
                    <BedDouble className="w-3.5 h-3.5" />
                    <span>Admit to IPD</span>
                  </button>
                )}

                {currentPatient.activeVisit && (
                  <button
                    onClick={() => endVisit(currentPatient.id)}
                    className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold transition flex items-center gap-1"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Close Visit</span>
                  </button>
                )}
              </div>
            </div>

            {/* Active Visit Info Bar */}
            {currentPatient.activeVisit && (
              <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-600 gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800 text-[10px] border border-emerald-300">
                    {currentPatient.activeVisit.type} ENCOUNTER
                  </span>
                  <span><strong>Started:</strong> {currentPatient.activeVisit.startDate}</span>
                  <span>•</span>
                  <span><strong>Department:</strong> {currentPatient.activeVisit.department}</span>
                  <span>•</span>
                  <span><strong>Physician:</strong> {currentPatient.activeVisit.attendingDoctor}</span>
                </div>
                <div className="text-slate-500 italic max-w-md truncate">
                  "{currentPatient.activeVisit.chiefComplaint}"
                </div>
              </div>
            )}
          </div>

          {/* Clinical Workarea Navigation Tabs */}
          <div className="flex items-center gap-1 border-b border-slate-200 bg-white px-3 pt-2 rounded-t-xl">
            <button
              onClick={() => setClinicalTab('consultation')}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition ${
                clinicalTab === 'consultation'
                  ? 'border-[#005f6b] text-[#005f6b]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Stethoscope className="w-4 h-4" />
              <span>Consultation & Diagnoses ({currentPatient.diagnoses.length})</span>
            </button>

            <button
              onClick={() => setClinicalTab('vitals')}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition ${
                clinicalTab === 'vitals'
                  ? 'border-[#005f6b] text-[#005f6b]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <HeartPulse className="w-4 h-4" />
              <span>Vitals & Biometrics</span>
            </button>

            <button
              onClick={() => setClinicalTab('medications')}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition ${
                clinicalTab === 'medications'
                  ? 'border-[#005f6b] text-[#005f6b]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Pill className="w-4 h-4" />
              <span>Medications & Rx ({currentPatient.medications.length})</span>
            </button>

            <button
              onClick={() => setClinicalTab('orders')}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition ${
                clinicalTab === 'orders'
                  ? 'border-[#005f6b] text-[#005f6b]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <FlaskConical className="w-4 h-4" />
              <span>Orders (Labs & Radiology) ({currentPatient.labOrders.length + currentPatient.radiologyOrders.length})</span>
            </button>
          </div>

          {/* TAB 1: CONSULTATION & DIAGNOSES */}
          {clinicalTab === 'consultation' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Left 2 Cols: Notes & Diagnoses */}
              <div className="lg:col-span-2 space-y-4">
                {/* Clinical Notes Box */}
                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-[#005f6b]" />
                      Clinical Encounter Notes & Examination
                    </h3>
                    {notesSavedAlert && (
                      <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Notes Saved!
                      </span>
                    )}
                  </div>

                  <textarea
                    rows={5}
                    value={clinicalNotesText || currentPatient.activeVisit?.clinicalNotes || ''}
                    onChange={(e) => setClinicalNotesText(e.target.value)}
                    placeholder="Document subjective symptoms, physical examination findings, system review, clinical impressions..."
                    className="w-full p-3 border border-slate-300 rounded-lg text-xs leading-relaxed focus:ring-2 focus:ring-[#005f6b]/20 focus:border-[#005f6b] outline-none"
                  />

                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      Logged by: {currentUser.name} ({currentUser.role})
                    </span>
                    <button
                      onClick={handleSaveNotes}
                      className="px-3.5 py-1.5 bg-[#005f6b] hover:bg-[#004e58] text-white rounded-lg text-xs font-bold shadow-xs transition"
                    >
                      Save Clinical Notes
                    </button>
                  </div>
                </div>

                {/* ICD-10 Diagnosis Entry */}
                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <Stethoscope className="w-4 h-4 text-[#005f6b]" />
                      Add ICD-10 Clinical Diagnosis
                    </h3>
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] font-semibold text-slate-600">Status:</label>
                      {(['Confirmed', 'Presumed'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setDiagStatus(st)}
                          className={`px-2 py-0.5 rounded text-xs font-medium ${
                            diagStatus === st
                              ? 'bg-teal-700 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={icdSearch}
                      onChange={(e) => setIcdSearch(e.target.value)}
                      placeholder="Search ICD-10 database by term (e.g. Malaria, Diabetes, Pneumonia) or code (B54, E11)..."
                      className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#005f6b]/20 focus:border-[#005f6b] outline-none"
                    />
                  </div>

                  {icdSearch.trim() && (
                    <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100 bg-slate-50">
                      {filteredIcd.length === 0 ? (
                        <div className="p-3 text-xs text-slate-500 text-center">
                          No ICD-10 entries matching "{icdSearch}".
                        </div>
                      ) : (
                        filteredIcd.map((item) => (
                          <div
                            key={item.code}
                            onClick={() => handleAddDiagnosis(item)}
                            className="p-2.5 hover:bg-teal-50 cursor-pointer flex items-center justify-between text-xs transition"
                          >
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-teal-800 bg-teal-100/60 px-1.5 py-0.5 rounded">
                                {item.code}
                              </span>
                              <span className="font-medium text-slate-800">{item.name}</span>
                            </div>
                            <span className="text-[11px] text-[#005f6b] font-semibold flex items-center gap-1">
                              <Plus className="w-3 h-3" /> Add
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* Active Diagnoses List */}
                  <div className="pt-2">
                    <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Active Diagnoses on Record
                    </div>
                    {currentPatient.diagnoses.length === 0 ? (
                      <div className="text-xs text-slate-400 italic">No diagnoses recorded yet.</div>
                    ) : (
                      <div className="space-y-2">
                        {currentPatient.diagnoses.map((d) => (
                          <div
                            key={d.id}
                            className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-xs text-teal-900 bg-white border border-teal-200 px-1.5 py-0.5 rounded">
                                  {d.code}
                                </span>
                                <span className="text-xs font-bold text-slate-900">{d.name}</span>
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                    d.status === 'Confirmed'
                                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                                  }`}
                                >
                                  {d.status}
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-500 mt-1">
                                Diagnosed on {d.date} by {d.physician}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Col: Quick Clinical Overview & Vitals snapshot */}
              <div className="space-y-4">
                {/* Vitals Snapshot Card */}
                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <HeartPulse className="w-4 h-4 text-rose-600" />
                      Latest Vitals
                    </h3>
                    <button
                      onClick={() => setShowVitalsModal(true)}
                      className="text-xs text-[#005f6b] hover:text-[#004e58] font-semibold"
                    >
                      + Record New
                    </button>
                  </div>

                  {latestVitals ? (
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2 rounded bg-slate-50 border border-slate-200">
                        <span className="text-[10px] text-slate-500 block">Temperature</span>
                        <span className={`font-bold text-sm ${latestVitals.temperature > 37.8 ? 'text-rose-600' : 'text-slate-800'}`}>
                          {latestVitals.temperature}°C
                        </span>
                      </div>

                      <div className="p-2 rounded bg-slate-50 border border-slate-200">
                        <span className="text-[10px] text-slate-500 block">Pulse / Heart Rate</span>
                        <span className="font-bold text-sm text-slate-800">{latestVitals.pulse} bpm</span>
                      </div>

                      <div className="p-2 rounded bg-slate-50 border border-slate-200">
                        <span className="text-[10px] text-slate-500 block">Blood Pressure</span>
                        <span className="font-bold text-sm text-slate-800">
                          {latestVitals.bloodPressureSystolic}/{latestVitals.bloodPressureDiastolic} mmHg
                        </span>
                      </div>

                      <div className="p-2 rounded bg-slate-50 border border-slate-200">
                        <span className="text-[10px] text-slate-500 block">SpO2 Oxygen</span>
                        <span className={`font-bold text-sm ${latestVitals.oxygenSaturation < 95 ? 'text-amber-600' : 'text-slate-800'}`}>
                          {latestVitals.oxygenSaturation}%
                        </span>
                      </div>

                      <div className="p-2 rounded bg-slate-50 border border-slate-200">
                        <span className="text-[10px] text-slate-500 block">Resp. Rate</span>
                        <span className="font-bold text-sm text-slate-800">{latestVitals.respiratoryRate}/min</span>
                      </div>

                      <div className="p-2 rounded bg-slate-50 border border-slate-200">
                        <span className="text-[10px] text-slate-500 block">BMI (Wt/Ht)</span>
                        <span className="font-bold text-sm text-slate-800">
                          {latestVitals.bmi || '-'} ({latestVitals.weight}kg)
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 text-center text-xs text-slate-400 bg-slate-50 rounded-lg">
                      No vitals recorded for current visit.
                    </div>
                  )}
                </div>

                {/* Active Prescriptions Snapshot */}
                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <Pill className="w-4 h-4 text-amber-600" />
                      Active Medications ({currentPatient.medications.length})
                    </h3>
                    <button
                      onClick={() => setClinicalTab('medications')}
                      className="text-xs text-[#005f6b] hover:text-[#004e58] font-semibold"
                    >
                      Prescribe
                    </button>
                  </div>

                  {currentPatient.medications.length === 0 ? (
                    <div className="text-xs text-slate-400 italic py-2">No active medications.</div>
                  ) : (
                    <div className="space-y-1.5">
                      {currentPatient.medications.slice(0, 3).map((m) => (
                        <div key={m.id} className="p-2 bg-slate-50 rounded border border-slate-200 text-xs">
                          <div className="font-bold text-slate-900">{m.drugName} ({m.dose})</div>
                          <div className="text-[11px] text-slate-500">{m.frequency} • {m.duration}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: VITALS & BIOMETRICS */}
          {clinicalTab === 'vitals' && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Vitals & Anthropometric History</h3>
                  <p className="text-xs text-slate-500">Track longitudinal physiological parameters across hospital encounters</p>
                </div>
                <button
                  onClick={() => setShowVitalsModal(true)}
                  className="px-4 py-2 bg-[#005f6b] hover:bg-[#004e58] text-white rounded-lg text-xs font-bold shadow-xs transition flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Record New Vitals</span>
                </button>
              </div>

              {currentPatient.vitalsHistory.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  No vitals history recorded yet for this patient.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200 uppercase tracking-wider">
                      <tr>
                        <th className="py-2.5 px-3">Date / Time</th>
                        <th className="py-2.5 px-3">Temp (°C)</th>
                        <th className="py-2.5 px-3">Pulse (bpm)</th>
                        <th className="py-2.5 px-3">BP (mmHg)</th>
                        <th className="py-2.5 px-3">Resp Rate</th>
                        <th className="py-2.5 px-3">SpO2 (%)</th>
                        <th className="py-2.5 px-3">Weight (kg)</th>
                        <th className="py-2.5 px-3">Height (cm)</th>
                        <th className="py-2.5 px-3">BMI</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {currentPatient.vitalsHistory.map((v, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/60">
                          <td className="py-2.5 px-3 font-medium text-slate-900">{v.date}</td>
                          <td className="py-2.5 px-3">
                            <span className={v.temperature > 37.8 ? 'font-bold text-rose-600' : 'text-slate-800'}>
                              {v.temperature}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-slate-800">{v.pulse}</td>
                          <td className="py-2.5 px-3 font-medium text-slate-800">
                            {v.bloodPressureSystolic}/{v.bloodPressureDiastolic}
                          </td>
                          <td className="py-2.5 px-3 text-slate-800">{v.respiratoryRate}</td>
                          <td className="py-2.5 px-3">
                            <span className={v.oxygenSaturation < 95 ? 'font-bold text-amber-600' : 'text-slate-800'}>
                              {v.oxygenSaturation}%
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-slate-800">{v.weight}</td>
                          <td className="py-2.5 px-3 text-slate-800">{v.height}</td>
                          <td className="py-2.5 px-3 font-bold text-slate-800">{v.bmi || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: MEDICATIONS & RX */}
          {clinicalTab === 'medications' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Prescribe Medication Form */}
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs lg:col-span-1 space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Pill className="w-4 h-4 text-[#005f6b]" />
                  Order Electronic Prescription
                </h3>

                <form onSubmit={handleAddMedication} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Select Formulary Drug
                    </label>
                    <select
                      value={selectedDrug}
                      onChange={(e) => {
                        setSelectedDrug(e.target.value);
                        const match = FORMULARY_DRUGS.find((f) => f.name === e.target.value);
                        if (match) {
                          setMedDose(match.strength);
                          setMedRoute(match.route as any);
                          setMedFrequency(match.defaultFreq);
                          setMedDuration(match.defaultDuration);
                        }
                      }}
                      className="w-full p-2 border border-slate-300 rounded-lg outline-none bg-white focus:border-[#005f6b]"
                    >
                      {FORMULARY_DRUGS.map((d) => (
                        <option key={d.name} value={d.name}>
                          {d.name} ({d.strength}) - Stock: {d.stock}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Dose / Strength</label>
                      <input
                        type="text"
                        value={medDose}
                        onChange={(e) => setMedDose(e.target.value)}
                        className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:border-[#005f6b]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Route</label>
                      <select
                        value={medRoute}
                        onChange={(e) => setMedRoute(e.target.value as any)}
                        className="w-full p-2 border border-slate-300 rounded-lg outline-none bg-white focus:border-[#005f6b]"
                      >
                        <option value="Oral">Oral</option>
                        <option value="IV">IV (Intravenous)</option>
                        <option value="IM">IM (Intramuscular)</option>
                        <option value="Inhalation">Inhalation</option>
                        <option value="Topical">Topical</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Frequency</label>
                      <select
                        value={medFrequency}
                        onChange={(e) => setMedFrequency(e.target.value)}
                        className="w-full p-2 border border-slate-300 rounded-lg outline-none bg-white focus:border-[#005f6b]"
                      >
                        <option value="OD (Once daily)">OD (Once daily)</option>
                        <option value="BD (Twice daily)">BD (Twice daily)</option>
                        <option value="TDS (Thrice daily)">TDS (Thrice daily)</option>
                        <option value="QDS (Four times daily)">QDS (Four times)</option>
                        <option value="PRN (As needed)">PRN (As needed)</option>
                        <option value="STAT (Immediately)">STAT (Immediately)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Duration</label>
                      <input
                        type="text"
                        value={medDuration}
                        onChange={(e) => setMedDuration(e.target.value)}
                        placeholder="e.g. 5 days"
                        className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:border-[#005f6b]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Dosage Instructions</label>
                    <input
                      type="text"
                      value={medInstructions}
                      onChange={(e) => setMedInstructions(e.target.value)}
                      placeholder="e.g. Take after breakfast and dinner"
                      className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:border-[#005f6b]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-[#005f6b] hover:bg-[#004e58] text-white rounded-lg font-bold shadow-xs transition flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add to Prescriptions</span>
                  </button>
                </form>
              </div>

              {/* Medication History & Dispense Status */}
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Patient Prescription Records ({currentPatient.medications.length})
                  </h3>
                  <span className="text-[11px] text-slate-500">
                    Orders automatically sync with Pharmacy Dispensary
                  </span>
                </div>

                {currentPatient.medications.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400">
                    No medications prescribed yet.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {currentPatient.medications.map((m) => (
                      <div key={m.id} className="py-3 flex items-start justify-between gap-3 text-xs">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">{m.drugName}</span>
                            <span className="px-1.5 py-0.2 rounded bg-slate-100 font-mono text-[10px] text-slate-700">
                              {m.dose} • {m.route}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                m.dispensedStatus === 'Dispensed'
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                  : 'bg-amber-100 text-amber-800 border border-amber-300'
                              }`}
                            >
                              {m.dispensedStatus}
                            </span>
                          </div>
                          <div className="text-slate-600 mt-0.5">
                            <strong>Schedule:</strong> {m.frequency} for {m.duration} — {m.instructions}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-1">
                            Prescribed {m.prescribedDate} by {m.prescribedBy}
                            {m.dispensedDate && ` • Dispensed ${m.dispensedDate} by ${m.dispensedBy}`}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: ORDERS (LAB & RADIOLOGY) */}
          {clinicalTab === 'orders' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Order Labs Section */}
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <FlaskConical className="w-4 h-4 text-amber-600" />
                    Laboratory Investigation Orders
                  </h3>
                  <span className="text-[10px] bg-amber-50 text-amber-800 px-2 py-0.5 rounded border border-amber-200 font-medium">
                    OpenELIS Linked
                  </span>
                </div>

                <form onSubmit={handleAddLab} className="flex gap-2">
                  <select
                    value={selectedLabTest}
                    onChange={(e) => setSelectedLabTest(e.target.value)}
                    className="flex-1 p-2 border border-slate-300 rounded-lg text-xs outline-none bg-white focus:border-[#005f6b]"
                  >
                    {LAB_CATALOG.map((l) => (
                      <option key={l.testName} value={l.testName}>
                        {l.testName} ({l.category} - {l.sampleType})
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#005f6b] hover:bg-[#004e58] text-white rounded-lg text-xs font-bold transition flex items-center gap-1 shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Order Test</span>
                  </button>
                </form>

                <div className="space-y-2 pt-2">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Patient Lab Orders ({currentPatient.labOrders.length})
                  </span>
                  {currentPatient.labOrders.length === 0 ? (
                    <div className="text-xs text-slate-400 italic py-2">No lab investigations ordered.</div>
                  ) : (
                    <div className="space-y-2">
                      {currentPatient.labOrders.map((lo) => (
                        <div key={lo.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-900">{lo.testName}</span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                lo.sampleStatus === 'Completed'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {lo.sampleStatus}
                            </span>
                          </div>
                          {lo.result && (
                            <div className="mt-1.5 p-2 bg-white rounded border border-slate-200 flex items-center justify-between">
                              <div>
                                <span className="text-slate-500 text-[10px] block">Test Result:</span>
                                <span className={`font-bold ${lo.isAbnormal ? 'text-rose-600' : 'text-slate-800'}`}>
                                  {lo.result} {lo.unit}
                                </span>
                              </div>
                              <div className="text-right text-[10px] text-slate-400">
                                Ref: {lo.referenceRange}
                              </div>
                            </div>
                          )}
                          <div className="text-[10px] text-slate-400 mt-1">
                            Ordered: {lo.orderedDate} by {lo.orderedBy}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Order Radiology Section */}
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <Scan className="w-4 h-4 text-sky-600" />
                    Radiology & Imaging Orders
                  </h3>
                  <span className="text-[10px] bg-sky-50 text-sky-800 px-2 py-0.5 rounded border border-sky-200 font-medium">
                    PACS Linked
                  </span>
                </div>

                <form onSubmit={handleAddRadiology} className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Modality</label>
                      <select
                        value={radModality}
                        onChange={(e) => setRadModality(e.target.value as any)}
                        className="w-full p-2 border border-slate-300 rounded-lg outline-none bg-white focus:border-[#005f6b]"
                      >
                        <option value="X-Ray">X-Ray</option>
                        <option value="Ultrasound">Ultrasound</option>
                        <option value="CT Scan">CT Scan</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Body Region</label>
                      <input
                        type="text"
                        value={radBodyPart}
                        onChange={(e) => setRadBodyPart(e.target.value)}
                        placeholder="e.g. Chest PA, Pelvis, Abdomen"
                        className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:border-[#005f6b]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Clinical Indication</label>
                    <input
                      type="text"
                      value={radIndication}
                      onChange={(e) => setRadIndication(e.target.value)}
                      placeholder="e.g. Rule out consolidation, evaluate fracture"
                      className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:border-[#005f6b]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-[#005f6b] hover:bg-[#004e58] text-white rounded-lg font-bold transition flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Order Imaging Study</span>
                  </button>
                </form>

                <div className="space-y-2 pt-2">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Patient Radiology Orders ({currentPatient.radiologyOrders.length})
                  </span>
                  {currentPatient.radiologyOrders.length === 0 ? (
                    <div className="text-xs text-slate-400 italic py-2">No imaging studies ordered.</div>
                  ) : (
                    <div className="space-y-2">
                      {currentPatient.radiologyOrders.map((ro) => (
                        <div key={ro.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-900">{ro.modality}: {ro.bodyPart}</span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                ro.status === 'Reported'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-sky-100 text-sky-800'
                              }`}
                            >
                              {ro.status}
                            </span>
                          </div>
                          <div className="text-slate-600 mt-1">Indication: {ro.indication}</div>
                          {ro.impression && (
                            <div className="mt-1.5 p-2 bg-white rounded border border-slate-200">
                              <span className="text-[10px] text-slate-500 font-bold block">Radiologist Impression:</span>
                              <span className="text-slate-800">{ro.impression}</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="py-16 text-center text-sm text-slate-500 bg-white rounded-xl border border-slate-200">
          Please select a patient from the queue above to begin consultation.
        </div>
      )}

      {/* Record Vitals Modal */}
      {showVitalsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <HeartPulse className="w-5 h-5 text-[#005f6b]" />
                  Record Clinical Vitals
                </h3>
                <p className="text-xs text-slate-500">
                  {currentPatient?.givenName} {currentPatient?.familyName} ({currentPatient?.id})
                </p>
              </div>
              <button
                onClick={() => setShowVitalsModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveVitals} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Temperature (°C)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newVitals.temperature}
                    onChange={(e) => setNewVitals({ ...newVitals, temperature: parseFloat(e.target.value) || 37 })}
                    className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:border-[#005f6b]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Pulse / Heart Rate (bpm)</label>
                  <input
                    type="number"
                    value={newVitals.pulse}
                    onChange={(e) => setNewVitals({ ...newVitals, pulse: parseInt(e.target.value) || 72 })}
                    className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:border-[#005f6b]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">BP Systolic (mmHg)</label>
                  <input
                    type="number"
                    value={newVitals.bloodPressureSystolic}
                    onChange={(e) => setNewVitals({ ...newVitals, bloodPressureSystolic: parseInt(e.target.value) || 120 })}
                    className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:border-[#005f6b]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">BP Diastolic (mmHg)</label>
                  <input
                    type="number"
                    value={newVitals.bloodPressureDiastolic}
                    onChange={(e) => setNewVitals({ ...newVitals, bloodPressureDiastolic: parseInt(e.target.value) || 80 })}
                    className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:border-[#005f6b]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Respiratory Rate (/min)</label>
                  <input
                    type="number"
                    value={newVitals.respiratoryRate}
                    onChange={(e) => setNewVitals({ ...newVitals, respiratoryRate: parseInt(e.target.value) || 18 })}
                    className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:border-[#005f6b]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Oxygen Saturation SpO2 (%)</label>
                  <input
                    type="number"
                    value={newVitals.oxygenSaturation}
                    onChange={(e) => setNewVitals({ ...newVitals, oxygenSaturation: parseInt(e.target.value) || 98 })}
                    className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:border-[#005f6b]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={newVitals.weight}
                    onChange={(e) => setNewVitals({ ...newVitals, weight: parseFloat(e.target.value) || 60 })}
                    className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:border-[#005f6b]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Height (cm)</label>
                  <input
                    type="number"
                    value={newVitals.height}
                    onChange={(e) => setNewVitals({ ...newVitals, height: parseInt(e.target.value) || 165 })}
                    className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:border-[#005f6b]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowVitalsModal(false)}
                  className="px-3 py-1.5 border border-slate-300 rounded-lg font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#005f6b] hover:bg-[#004e58] text-white rounded-lg font-bold transition"
                >
                  Save Vitals
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admit to Ward Bed Modal */}
      {showAdmitModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <BedDouble className="w-5 h-5 text-indigo-600" />
                  Admit Patient to Inpatient Bed
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Assign a bed in ward for {currentPatient?.givenName} {currentPatient?.familyName}
                </p>
              </div>
              <button
                onClick={() => setShowAdmitModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Select Inpatient Ward</label>
                <select
                  value={selectedWardId}
                  onChange={(e) => {
                    setSelectedWardId(e.target.value);
                    setSelectedBedNumber('');
                  }}
                  className="w-full p-2 border border-slate-300 rounded-lg outline-none bg-white focus:border-[#005f6b]"
                >
                  {wards.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({w.type})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Select Available Bed</label>
                {availableBeds.length === 0 ? (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded text-rose-800 text-xs font-medium">
                    No vacant beds available in this ward right now. Please select another ward.
                  </div>
                ) : (
                  <select
                    value={selectedBedNumber}
                    onChange={(e) => setSelectedBedNumber(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg outline-none bg-white focus:border-[#005f6b]"
                  >
                    <option value="">-- Choose Bed --</option>
                    {availableBeds.map((b) => (
                      <option key={b.bedNumber} value={b.bedNumber}>
                        Bed {b.bedNumber} (Vacant)
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3">
              <button
                onClick={() => setShowAdmitModal(false)}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                disabled={!selectedBedNumber}
                onClick={() => {
                  if (!currentPatient || !selectedBedNumber) return;
                  admitToBed(currentPatient.id, selectedWardId, selectedBedNumber);
                  setShowAdmitModal(false);
                }}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition"
              >
                Confirm Admission
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
