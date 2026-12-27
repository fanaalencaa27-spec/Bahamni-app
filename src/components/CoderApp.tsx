import React, { useState, useMemo } from 'react';
import {
  FileCode,
  Search,
  CheckCircle2,
  Clock,
  HelpCircle,
  Plus,
  Trash2,
  User,
  Calendar,
  Stethoscope,
  Send,
  ExternalLink,
  BookOpen,
  Filter,
  Check,
  AlertCircle,
  Layers,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import { CodingRecord, CodingStatus } from '../types';
import { ICD10_DICTIONARY, PROCEDURE_DICTIONARY } from '../data/mockCodingData';

export const CoderApp: React.FC = () => {
  const {
    codingRecords,
    addDiagnosisToRecord,
    removeDiagnosisFromRecord,
    addProcedureToRecord,
    removeProcedureFromRecord,
    sendPhysicianQuery,
    finalizeCodingRecord,
    setSummaryPatientModalId,
    currentUser,
  } = useHospital();

  const [selectedRecordId, setSelectedRecordId] = useState<string>(codingRecords[0]?.id || '');
  const [filterStatus, setFilterStatus] = useState<'All' | CodingStatus>('All');
  const [filterVisitType, setFilterVisitType] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // ICD-10 Search / Lookup State
  const [icdSearch, setIcdSearch] = useState('');
  const [selectedChapter, setSelectedChapter] = useState<string>('All');
  const [lookupTab, setLookupTab] = useState<'diagnoses' | 'procedures' | 'conceptDictionary'>('diagnoses');
  const [customCode, setCustomCode] = useState('');
  const [customTitle, setCustomTitle] = useState('');

  // Physician Query Modal / Drawer State
  const [showQueryModal, setShowQueryModal] = useState(false);
  const [queryInput, setQueryInput] = useState('');

  // Selected Record
  const activeRecord = useMemo(() => {
    return codingRecords.find((r) => r.id === selectedRecordId) || codingRecords[0] || null;
  }, [codingRecords, selectedRecordId]);

  // Filtered Records
  const filteredRecords = useMemo(() => {
    return codingRecords.filter((rec) => {
      const matchStatus = filterStatus === 'All' || rec.status === filterStatus;
      const matchVisit = filterVisitType === 'All' || rec.visitType === filterVisitType;
      const matchSearch =
        rec.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rec.patientId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rec.chiefComplaint.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rec.attendingDoctor.toLowerCase().includes(searchQuery.toLowerCase());
      return matchStatus && matchVisit && matchSearch;
    });
  }, [codingRecords, filterStatus, filterVisitType, searchQuery]);

  // Unique Chapters for Filter
  const chapters = useMemo(() => {
    const set = new Set(ICD10_DICTIONARY.map((i) => i.chapter));
    return ['All', ...Array.from(set)];
  }, []);

  // Filtered ICD-10 codes in lookup
  const filteredIcdList = useMemo(() => {
    return ICD10_DICTIONARY.filter((item) => {
      const matchChapter = selectedChapter === 'All' || item.chapter === selectedChapter;
      const matchSearch =
        item.code.toLowerCase().includes(icdSearch.toLowerCase()) ||
        item.description.toLowerCase().includes(icdSearch.toLowerCase()) ||
        item.category.toLowerCase().includes(icdSearch.toLowerCase()) ||
        (item.snomedEquivalent && item.snomedEquivalent.includes(icdSearch));
      return matchChapter && matchSearch;
    });
  }, [selectedChapter, icdSearch]);

  // Quick stats for coder header
  const totalBacklog = codingRecords.length;
  const uncodedCount = codingRecords.filter((r) => r.status === 'Uncoded').length;
  const inProgressCount = codingRecords.filter((r) => r.status === 'In Progress').length;
  const codedCount = codingRecords.filter((r) => r.status === 'Coded').length;
  const queryCount = codingRecords.filter((r) => r.status === 'Query Sent').length;

  const handleAddDiagnosis = (item: { code: string; description: string; chapter: string; snomedEquivalent?: string }, type: 'Principal' | 'Secondary') => {
    if (!activeRecord) return;
    addDiagnosisToRecord(activeRecord.id, {
      code: item.code,
      title: item.description,
      type,
      poa: 'Y',
      snomedId: item.snomedEquivalent,
      chapter: item.chapter,
    });
  };

  const handleAddCustomDiagnosis = (type: 'Principal' | 'Secondary') => {
    if (!activeRecord || !customCode.trim() || !customTitle.trim()) return;
    addDiagnosisToRecord(activeRecord.id, {
      code: customCode.trim().toUpperCase(),
      title: customTitle.trim(),
      type,
      poa: 'Y',
      chapter: 'Clinical Coding Registry',
    });
    setCustomCode('');
    setCustomTitle('');
  };

  const handleAddProcedure = (proc: { code: string; title: string }) => {
    if (!activeRecord) return;
    addProcedureToRecord(activeRecord.id, {
      code: proc.code,
      title: proc.title,
      date: activeRecord.encounterDate,
      clinician: activeRecord.attendingDoctor,
    });
  };

  const handleSendQuery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRecord || !queryInput.trim()) return;
    sendPhysicianQuery(activeRecord.id, queryInput.trim(), activeRecord.attendingDoctor);
    setQueryInput('');
    setShowQueryModal(false);
  };

  return (
    <div className="space-y-4 pb-12">
      {/* Header Banner */}
      <div className="bg-[#005f6b] text-white p-5 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-white/10 rounded-lg">
              <FileCode className="w-6 h-6 text-teal-200" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Clinical Coder & Diagnosis Mapping</h1>
              <p className="text-xs text-teal-100">
                WHO ICD-10 • ICD-10-PCS • SNOMED CT Concept Mapping • DRG Severity Grouper
              </p>
            </div>
          </div>
        </div>

        {/* HIM Metric Badges */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="bg-white/10 border border-white/20 px-3 py-1.5 rounded-xl text-center min-w-[70px]">
            <div className="text-base font-bold leading-tight">{totalBacklog}</div>
            <div className="text-[10px] text-teal-200 font-medium">Total Charts</div>
          </div>
          <div className="bg-rose-500/20 border border-rose-300/30 px-3 py-1.5 rounded-xl text-center min-w-[70px]">
            <div className="text-base font-bold leading-tight text-rose-200">{uncodedCount}</div>
            <div className="text-[10px] text-rose-200 font-medium">Uncoded</div>
          </div>
          <div className="bg-amber-500/20 border border-amber-300/30 px-3 py-1.5 rounded-xl text-center min-w-[70px]">
            <div className="text-base font-bold leading-tight text-amber-200">{inProgressCount}</div>
            <div className="text-[10px] text-amber-200 font-medium">In Progress</div>
          </div>
          <div className="bg-emerald-500/20 border border-emerald-300/30 px-3 py-1.5 rounded-xl text-center min-w-[70px]">
            <div className="text-base font-bold leading-tight text-emerald-200">{codedCount}</div>
            <div className="text-[10px] text-emerald-200 font-medium">Coded</div>
          </div>
          <div className="bg-sky-500/20 border border-sky-300/30 px-3 py-1.5 rounded-xl text-center min-w-[70px]">
            <div className="text-base font-bold leading-tight text-sky-200">{queryCount}</div>
            <div className="text-[10px] text-sky-200 font-medium">CDI Queries</div>
          </div>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Coding Queue Worklist (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-teal-700" />
                <span>Coding Worklist Queue</span>
              </h2>
              <span className="text-[11px] font-semibold text-slate-500">
                {filteredRecords.length} Charts
              </span>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search patient, MRN, complaint..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600 focus:bg-white transition"
              />
            </div>

            {/* Status Pills */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1 text-[11px]">
              {(['All', 'Uncoded', 'In Progress', 'Query Sent', 'Coded'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setFilterStatus(st)}
                  className={`px-2.5 py-1 rounded-md font-semibold whitespace-nowrap transition cursor-pointer ${
                    filterStatus === st
                      ? 'bg-teal-700 text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {/* Visit Type Filter */}
            <div className="flex items-center justify-between text-[11px] text-slate-600 border-t border-slate-100 pt-2">
              <span className="font-semibold flex items-center gap-1">
                <Filter className="w-3 h-3 text-slate-400" /> Visit Type:
              </span>
              <select
                value={filterVisitType}
                onChange={(e) => setFilterVisitType(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-200 rounded px-2 py-0.5 focus:outline-hidden font-medium"
              >
                <option value="All">All Visit Types</option>
                <option value="IPD">Inpatient (IPD)</option>
                <option value="OPD">Outpatient (OPD)</option>
                <option value="Emergency">Emergency</option>
              </select>
            </div>
          </div>

          {/* Worklist Cards */}
          <div className="space-y-2 max-h-[calc(100vh-280px)] overflow-y-auto pr-1">
            {filteredRecords.length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400 text-xs">
                No patient charts match the selected filters.
              </div>
            ) : (
              filteredRecords.map((rec) => {
                const isSelected = activeRecord?.id === rec.id;
                const statusBadgeStyle = {
                  Uncoded: 'bg-rose-50 text-rose-700 border-rose-200',
                  'In Progress': 'bg-amber-50 text-amber-700 border-amber-200',
                  Coded: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                  'Query Sent': 'bg-sky-50 text-sky-700 border-sky-200',
                }[rec.status];

                return (
                  <div
                    key={rec.id}
                    onClick={() => setSelectedRecordId(rec.id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer text-xs space-y-2 ${
                      isSelected
                        ? 'bg-teal-50/40 border-teal-600 shadow-xs ring-1 ring-teal-500/20'
                        : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-slate-900 text-sm">{rec.patientName}</div>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-mono">
                          <span>{rec.patientId}</span>
                          <span>•</span>
                          <span className="font-sans">{rec.age}y / {rec.gender[0]}</span>
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] border ${statusBadgeStyle}`}>
                        {rec.status}
                      </span>
                    </div>

                    <p className="text-slate-600 text-[11px] line-clamp-2 leading-relaxed">
                      {rec.chiefComplaint}
                    </p>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                      <span className="font-medium text-slate-700">
                        {rec.visitType} • {rec.wardName || 'OPD'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-bold">
                          {rec.diagnoses.length} ICDs
                        </span>
                        {rec.procedures.length > 0 && (
                          <span className="bg-teal-50 text-teal-800 px-1.5 py-0.5 rounded font-bold">
                            {rec.procedures.length} Procs
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Coder Audit & Classification Workspace (8 cols) */}
        {activeRecord ? (
          <div className="lg:col-span-8 space-y-4">
            {/* Record Summary Banner */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-teal-100 text-teal-800 font-bold text-base flex items-center justify-center shrink-0">
                    {activeRecord.patientName[0]}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-base font-bold text-slate-900">{activeRecord.patientName}</h2>
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
                        {activeRecord.patientId}
                      </span>
                      <span className="px-2 py-0.5 rounded font-bold text-[10px] bg-slate-100 text-slate-700">
                        {activeRecord.visitType} • {activeRecord.wardName || 'Clinic'}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Attending Physician: <strong className="text-slate-700">{activeRecord.attendingDoctor}</strong> • Date: {activeRecord.encounterDate}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSummaryPatientModalId(activeRecord.patientId)}
                    className="px-3 py-1.5 text-xs font-semibold text-[#005f6b] hover:bg-teal-50 border border-teal-200 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>View 360 Chart</span>
                  </button>

                  <button
                    onClick={() => setShowQueryModal(true)}
                    className="px-3 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-50 border border-sky-200 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>CDI Query</span>
                  </button>
                </div>
              </div>

              {/* Physician Clinical Documentation Review */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs bg-slate-50/80 p-3.5 rounded-lg border border-slate-200/80">
                <div className="space-y-1">
                  <div className="font-bold text-slate-700 flex items-center gap-1.5">
                    <Stethoscope className="w-3.5 h-3.5 text-teal-700" />
                    <span>Chief Complaint & History</span>
                  </div>
                  <p className="text-slate-600 text-[11px] leading-relaxed bg-white p-2.5 rounded border border-slate-200">
                    {activeRecord.chiefComplaint}
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="font-bold text-slate-700 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-teal-700" />
                    <span>Attending Physician Clinical Summary</span>
                  </div>
                  <p className="text-slate-600 text-[11px] leading-relaxed bg-white p-2.5 rounded border border-slate-200 max-h-24 overflow-y-auto">
                    {activeRecord.clinicalSummary}
                  </p>
                </div>

                {activeRecord.dischargeSummary && (
                  <div className="md:col-span-2 space-y-1">
                    <div className="font-bold text-slate-700">Discharge / Post-Op Summary:</div>
                    <p className="text-slate-600 text-[11px] bg-white p-2 rounded border border-slate-200">
                      {activeRecord.dischargeSummary}
                    </p>
                  </div>
                )}
              </div>

              {/* Open Queries Alert if any */}
              {activeRecord.queries.length > 0 && (
                <div className="bg-sky-50 border border-sky-200 rounded-lg p-3 text-xs space-y-2">
                  <div className="font-bold text-sky-900 flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-sky-700" />
                    <span>Clinical Documentation Queries (CDI)</span>
                  </div>
                  {activeRecord.queries.map((q) => (
                    <div key={q.id} className="bg-white p-2.5 rounded border border-sky-200 text-[11px] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-800">To: {q.doctorName}</span>
                        <span className="text-slate-400">{q.date}</span>
                      </div>
                      <p className="text-slate-600 italic">"{q.queryText}"</p>
                      <div className="flex items-center gap-2 pt-1 text-[10px]">
                        <span className={`px-1.5 py-0.5 rounded font-bold ${q.status === 'Open' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                          Status: {q.status}
                        </span>
                        {q.response && (
                          <span className="text-emerald-700 font-medium">Doctor Response: {q.response}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Coded Diagnoses Table (ICD-10-CM / WHO) */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    <FileCode className="w-4 h-4 text-teal-700" />
                    <span>Assigned ICD-10 Diagnoses & Classifications</span>
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Principal Diagnosis (PDX) is the condition established after study to be chiefly responsible for occasioning the admission.
                  </p>
                </div>
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
                  {activeRecord.diagnoses.length} Coded
                </span>
              </div>

              {activeRecord.diagnoses.length === 0 ? (
                <div className="p-6 text-center border-2 border-dashed border-slate-200 rounded-xl text-slate-400 text-xs">
                  No ICD-10 diagnoses coded yet. Use the code lookup below to assign Principal and Secondary codes.
                </div>
              ) : (
                <div className="space-y-2">
                  {activeRecord.diagnoses.map((diag) => {
                    const isPrincipal = diag.type === 'Principal';
                    return (
                      <div
                        key={diag.id}
                        className={`p-3 rounded-xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
                          isPrincipal
                            ? 'bg-teal-50/60 border-teal-400 ring-1 ring-teal-500/20'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-sm font-bold bg-white text-teal-900 px-2 py-0.5 rounded border border-teal-300 shadow-2xs">
                              {diag.code}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                                isPrincipal
                                  ? 'bg-teal-800 text-white shadow-2xs'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {diag.type === 'Principal' ? '★ Principal (PDX)' : 'Secondary (SDX)'}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono text-[10px]">
                              POA: {diag.poa}
                            </span>
                            {diag.snomedId && (
                              <span className="text-[10px] text-slate-500 font-mono">
                                SNOMED: {diag.snomedId}
                              </span>
                            )}
                          </div>
                          <div className="font-bold text-slate-900 text-xs">{diag.title}</div>
                          <div className="text-[10px] text-slate-500">{diag.chapter}</div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center">
                          {!isPrincipal && (
                            <button
                              onClick={() => {
                                // Switch to Principal
                                addDiagnosisToRecord(activeRecord.id, {
                                  code: diag.code,
                                  title: diag.title,
                                  type: 'Principal',
                                  poa: diag.poa,
                                  snomedId: diag.snomedId,
                                  chapter: diag.chapter,
                                });
                                removeDiagnosisFromRecord(activeRecord.id, diag.id);
                              }}
                              className="px-2 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded text-[11px] font-semibold transition cursor-pointer"
                            >
                              Make Principal
                            </button>
                          )}
                          <button
                            onClick={() => removeDiagnosisFromRecord(activeRecord.id, diag.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition cursor-pointer"
                            title="Delete diagnosis"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Coded Procedures Table (ICD-10-PCS) */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-teal-700" />
                    <span>Assigned Surgical & Clinical Procedures (ICD-10-PCS)</span>
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Surgical interventions, diagnostic bronchoscopy, catheterization, and therapeutic injections
                  </p>
                </div>
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
                  {activeRecord.procedures.length} Procedures
                </span>
              </div>

              {activeRecord.procedures.length === 0 ? (
                <div className="p-4 text-center border-2 border-dashed border-slate-200 rounded-xl text-slate-400 text-xs">
                  No surgical or invasive procedures documented for this encounter.
                </div>
              ) : (
                <div className="space-y-2">
                  {activeRecord.procedures.map((proc) => (
                    <div
                      key={proc.id}
                      className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-3 text-xs shadow-2xs"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold bg-teal-50 text-teal-900 px-2 py-0.5 rounded border border-teal-200">
                            {proc.code}
                          </span>
                          <span className="font-bold text-slate-900">{proc.title}</span>
                        </div>
                        <div className="text-[10px] text-slate-500">
                          Date: {proc.date} • Clinician: {proc.clinician}
                        </div>
                      </div>
                      <button
                        onClick={() => removeProcedureFromRecord(activeRecord.id, proc.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition cursor-pointer"
                        title="Delete procedure"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* DRG & Reimbursement Preview */}
            <div className="bg-gradient-to-r from-teal-900 to-slate-900 text-white p-4 rounded-xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
              <div>
                <div className="text-[11px] text-teal-300 font-bold uppercase tracking-wider">
                  DRG Classification & Case-Mix Grouper
                </div>
                <div className="text-sm sm:text-base font-bold text-white mt-0.5">
                  {activeRecord.drgGroup || 'DRG-999: Unclassified Medical Encounter'}
                </div>
                <div className="text-[11px] text-teal-200/80 mt-0.5">
                  Assigned Case-Mix Weight: <strong className="text-white font-mono">{activeRecord.drgWeight || 0.75}</strong> • Severity: Moderate • ROM: Low
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                {activeRecord.status !== 'Coded' ? (
                  <button
                    onClick={() => finalizeCodingRecord(activeRecord.id)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 shadow-xs transition cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Finalize & Sign Off Coding</span>
                  </button>
                ) : (
                  <div className="px-3 py-1.5 bg-emerald-500/20 border border-emerald-400 text-emerald-300 rounded-lg font-bold flex items-center gap-1.5">
                    <Check className="w-4 h-4" />
                    <span>Coded by {activeRecord.assignedCoder} ({activeRecord.codedDate})</span>
                  </div>
                )}
              </div>
            </div>

            {/* Standard Terminology & Code Lookup Panel */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setLookupTab('diagnoses')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      lookupTab === 'diagnoses'
                        ? 'bg-[#005f6b] text-white shadow-2xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    ICD-10 Diagnosis Dictionary
                  </button>
                  <button
                    onClick={() => setLookupTab('procedures')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      lookupTab === 'procedures'
                        ? 'bg-[#005f6b] text-white shadow-2xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    ICD-10-PCS Procedures
                  </button>
                  <button
                    onClick={() => setLookupTab('conceptDictionary')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      lookupTab === 'conceptDictionary'
                        ? 'bg-[#005f6b] text-white shadow-2xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    OpenMRS Concept Dict
                  </button>
                </div>
              </div>

              {/* Tab 1: ICD-10 Diagnoses Lookup */}
              {lookupTab === 'diagnoses' && (
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row items-center gap-2">
                    <div className="relative flex-1 w-full">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={icdSearch}
                        onChange={(e) => setIcdSearch(e.target.value)}
                        placeholder="Search ICD-10 code, disease name, malaria, diabetes, fracture..."
                        className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:border-teal-600 focus:bg-white transition"
                      />
                    </div>
                    <select
                      value={selectedChapter}
                      onChange={(e) => setSelectedChapter(e.target.value)}
                      className="w-full sm:w-56 text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 focus:outline-hidden font-medium"
                    >
                      {chapters.map((ch) => (
                        <option key={ch} value={ch}>
                          {ch}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Code Results List */}
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {filteredIcdList.map((item) => (
                      <div
                        key={item.code}
                        className="p-3 bg-slate-50 hover:bg-teal-50/40 border border-slate-200 hover:border-teal-300 rounded-xl transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold bg-white text-teal-800 px-2 py-0.5 rounded border border-teal-200">
                              {item.code}
                            </span>
                            <span className="font-bold text-slate-900">{item.description}</span>
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {item.chapter} • <span className="font-mono">SNOMED: {item.snomedEquivalent}</span>
                          </div>
                          {item.includesNotes && (
                            <div className="text-[10px] text-slate-400 italic">
                              Includes: {item.includesNotes}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                          <button
                            onClick={() => handleAddDiagnosis(item, 'Principal')}
                            className="px-2.5 py-1 bg-teal-700 hover:bg-teal-800 text-white rounded font-bold text-[11px] transition cursor-pointer"
                          >
                            + Principal
                          </button>
                          <button
                            onClick={() => handleAddDiagnosis(item, 'Secondary')}
                            className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded font-bold text-[11px] transition cursor-pointer"
                          >
                            + Secondary
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Manual Free-Text Entry Fallback */}
                  <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center gap-2">
                    <span className="text-[11px] font-bold text-slate-500 whitespace-nowrap">
                      Unlisted ICD-10 Code:
                    </span>
                    <input
                      type="text"
                      value={customCode}
                      onChange={(e) => setCustomCode(e.target.value)}
                      placeholder="Code (e.g. K35.80)"
                      className="w-28 text-xs bg-slate-50 border border-slate-200 rounded px-2 py-1.5 uppercase font-mono"
                    />
                    <input
                      type="text"
                      value={customTitle}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      placeholder="Clinical diagnosis description..."
                      className="flex-1 text-xs bg-slate-50 border border-slate-200 rounded px-2 py-1.5"
                    />
                    <button
                      onClick={() => handleAddCustomDiagnosis('Secondary')}
                      disabled={!customCode.trim() || !customTitle.trim()}
                      className="px-3 py-1.5 bg-slate-800 disabled:opacity-50 text-white rounded font-bold text-xs cursor-pointer"
                    >
                      Add Code
                    </button>
                  </div>
                </div>
              )}

              {/* Tab 2: Procedures Lookup */}
              {lookupTab === 'procedures' && (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {PROCEDURE_DICTIONARY.map((proc) => (
                    <div
                      key={proc.code}
                      className="p-3 bg-slate-50 hover:bg-teal-50/40 border border-slate-200 hover:border-teal-300 rounded-xl transition flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold bg-white text-teal-800 px-2 py-0.5 rounded border border-teal-200">
                            {proc.code}
                          </span>
                          <span className="font-bold text-slate-900">{proc.title}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Specialty: {proc.specialty} • Complexity: {proc.complexity}
                        </div>
                      </div>

                      <button
                        onClick={() => handleAddProcedure(proc)}
                        className="px-3 py-1 bg-teal-700 hover:bg-teal-800 text-white rounded font-bold text-xs transition cursor-pointer"
                      >
                        + Assign Procedure
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Tab 3: OpenMRS Concept Dictionary */}
              {lookupTab === 'conceptDictionary' && (
                <div className="space-y-3 text-xs">
                  <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl text-teal-900">
                    <h4 className="font-bold">OpenMRS Standardized Medical Concept Dictionary</h4>
                    <p className="text-[11px] text-teal-800 mt-0.5">
                      Bahmni integrates the OpenMRS Concept Dictionary (CIEL - Columbia International eHealth Laboratory). Every diagnosis, lab test, and prescription is bound to an immutable Concept ID.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto">
                    {[
                      { conceptId: 'CONCEPT-1123', name: 'Plasmodium Falciparum Malaria', class: 'Diagnosis', map: 'ICD-10: B50.9' },
                      { conceptId: 'CONCEPT-1142', name: 'Type 2 Diabetes Mellitus', class: 'Diagnosis', map: 'ICD-10: E11.9' },
                      { conceptId: 'CONCEPT-1188', name: 'Essential Hypertension', class: 'Diagnosis', map: 'ICD-10: I10' },
                      { conceptId: 'CONCEPT-1240', name: 'Bacterial Pneumonia', class: 'Diagnosis', map: 'ICD-10: J18.9' },
                      { conceptId: 'CONCEPT-1322', name: 'Acute Appendicitis', class: 'Diagnosis', map: 'ICD-10: K35.80' },
                      { conceptId: 'CONCEPT-1410', name: 'Intracapsular Femur Fracture', class: 'Diagnosis', map: 'ICD-10: S72.001A' },
                    ].map((c) => (
                      <div key={c.conceptId} className="p-2.5 bg-white rounded-lg border border-slate-200 space-y-0.5">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] text-teal-700 font-bold">{c.conceptId}</span>
                          <span className="text-[10px] px-1.5 py-0.2 bg-slate-100 rounded text-slate-600">{c.class}</span>
                        </div>
                        <div className="font-bold text-slate-900 text-xs">{c.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono">Standard Mapping: {c.map}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-400">
            Select a patient chart from the worklist to start clinical coding.
          </div>
        )}
      </div>

      {/* Physician Query (CDI) Modal */}
      {showQueryModal && activeRecord && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-5 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-sky-50 text-sky-700 rounded-lg">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Send Physician CDI Documentation Query</h3>
                  <p className="text-[11px] text-slate-500">
                    To: {activeRecord.attendingDoctor} • Patient: {activeRecord.patientName} ({activeRecord.patientId})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowQueryModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSendQuery} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Clinical Clarification Request</label>
                <textarea
                  rows={4}
                  value={queryInput}
                  onChange={(e) => setQueryInput(e.target.value)}
                  placeholder="e.g. Please clarify if the patient's pneumonia is community-acquired or aspiration, and whether the acute kidney injury has resolved."
                  className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-sky-600 focus:bg-white transition"
                  required
                />
              </div>

              <div className="bg-amber-50 border border-amber-200 p-2.5 rounded-lg text-[11px] text-amber-800 flex items-start gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>
                  Query will be flagged on the physician's EMR clinical consultation queue. Chart status will transition to <strong>"Query Sent"</strong>.
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowQueryModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold text-xs transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-sky-700 hover:bg-sky-800 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 shadow-xs transition cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Query to Physician</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
