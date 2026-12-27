import React, { useState } from 'react';
import {
  X,
  User,
  HeartPulse,
  Pill,
  FlaskConical,
  Radiation,
  FileText,
  AlertTriangle,
  Printer,
  ExternalLink,
  BedDouble,
  Calendar,
  Phone,
  MapPin,
  Clock,
  Upload,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';

export const PatientSummaryModal: React.FC = () => {
  const {
    summaryPatientModalId,
    setSummaryPatientModalId,
    patients,
    setActivePatientId,
    setActiveApp,
  } = useHospital();

  const [activeTab, setActiveTab] = useState<'vitals' | 'encounters' | 'meds' | 'labs' | 'imaging' | 'docs'>('encounters');

  if (!summaryPatientModalId) return null;

  const patient = patients.find((p) => p.id === summaryPatientModalId);
  if (!patient) return null;

  const handleOpenInClinical = () => {
    setActivePatientId(patient.id);
    setActiveApp('clinical');
    setSummaryPatientModalId(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Patient Banner */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-teal-900 to-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-teal-200 font-bold text-lg shrink-0">
              {patient.givenName[0]}
              {patient.familyName[0]}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-bold">
                  {patient.givenName} {patient.familyName}
                </h2>
                <span className="px-2 py-0.5 rounded font-mono font-bold text-xs bg-teal-500/20 text-teal-200 border border-teal-400/30">
                  {patient.id}
                </span>
                {patient.assignedBed && (
                  <span className="px-2 py-0.5 rounded text-xs font-bold bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 flex items-center gap-1">
                    <BedDouble className="w-3 h-3" />
                    Bed {patient.assignedBed.bedNumber} ({patient.assignedBed.wardName})
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-300 mt-1 flex items-center gap-3 flex-wrap">
                <span>
                  {patient.gender} • {patient.age} yrs (DOB: {patient.birthDate})
                </span>
                <span>• Blood: <strong className="text-teal-300">{patient.bloodGroup}</strong></span>
                <span className="flex items-center gap-1">
                  <Phone className="w-3 h-3" />
                  {patient.phone}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {patient.village}, {patient.district}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              onClick={handleOpenInClinical}
              className="px-3 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Consultation</span>
            </button>
            <button
              onClick={() => window.print()}
              className="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-medium transition flex items-center gap-1"
              title="Print Summary"
            >
              <Printer className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setSummaryPatientModalId(null)}
              className="p-1.5 hover:bg-white/10 text-slate-300 hover:text-white rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Allergy alert ribbon */}
        {patient.allergies.length > 0 && (
          <div className="bg-rose-50 border-b border-rose-200 px-4 py-2 flex items-center gap-2 text-xs font-bold text-rose-800">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>KNOWN ALLERGIES / ADVERSE DRUG REACTIONS: {patient.allergies.join(', ')}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 border-b border-slate-200 bg-slate-50 px-4 pt-2 overflow-x-auto text-xs">
          {[
            { id: 'encounters', label: 'Consultations & History', icon: FileText },
            { id: 'vitals', label: 'Vital Signs', icon: HeartPulse },
            { id: 'meds', label: 'Medications & Rx', icon: Pill },
            { id: 'labs', label: 'Laboratory Orders', icon: FlaskConical },
            { id: 'imaging', label: 'Radiology / PACS', icon: Radiation },
            { id: 'docs', label: `Documents (${patient.documents?.length || 0})`, icon: Upload },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3.5 py-2 font-semibold flex items-center gap-1.5 border-b-2 transition whitespace-nowrap ${
                  isActive
                    ? 'border-teal-700 text-teal-900 bg-white'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-teal-700' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Panel */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4 text-xs">
          {/* TAB 1: Encounters & History */}
          {activeTab === 'encounters' && (
            <div className="space-y-4">
              {/* Diagnoses */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <h3 className="font-bold text-slate-800 mb-2">Active Problems & Diagnoses</h3>
                {patient.diagnoses.length === 0 ? (
                  <div className="text-slate-400">No diagnoses documented yet.</div>
                ) : (
                  <div className="space-y-1.5">
                    {patient.diagnoses.map((d) => (
                      <div
                        key={d.id}
                        className="flex items-center justify-between bg-white p-2 rounded-lg border border-slate-200"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-teal-800 font-bold bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200">
                            {d.code}
                          </span>
                          <span className="font-bold text-slate-900">{d.diagnosisName}</span>
                          <span className="text-[10px] text-slate-500">({d.certainty})</span>
                        </div>
                        <span className="text-[10px] text-slate-400">
                          {d.recordedDate} by {d.recordedBy}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Consultation Encounters */}
              <div className="space-y-3">
                <h3 className="font-bold text-slate-800">Clinical Encounters Timeline</h3>
                {patient.encounters.length === 0 ? (
                  <div className="text-slate-400">No encounters recorded.</div>
                ) : (
                  patient.encounters.map((enc) => (
                    <div
                      key={enc.id}
                      className="p-4 rounded-xl border border-slate-200 bg-white space-y-2 shadow-xs"
                    >
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{enc.encounterType}</span>
                          <span className="text-slate-400">• {enc.location}</span>
                        </div>
                        <span className="text-[11px] text-slate-500">
                          {enc.encounterDate} — {enc.provider}
                        </span>
                      </div>

                      {enc.chiefComplaint && (
                        <div>
                          <strong className="text-slate-700">Chief Complaint:</strong>{' '}
                          <span className="text-slate-900">{enc.chiefComplaint}</span>
                        </div>
                      )}
                      {enc.historyOfPresentIllness && (
                        <div>
                          <strong className="text-slate-700">History of Present Illness:</strong>{' '}
                          <span className="text-slate-600">{enc.historyOfPresentIllness}</span>
                        </div>
                      )}
                      {enc.physicalExam && (
                        <div>
                          <strong className="text-slate-700">Physical Examination:</strong>{' '}
                          <span className="text-slate-600">{enc.physicalExam}</span>
                        </div>
                      )}
                      {enc.clinicalNotes && (
                        <div className="p-2.5 bg-slate-50 rounded-lg text-slate-700 italic border border-slate-200">
                          "{enc.clinicalNotes}"
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 2: Vitals */}
          {activeTab === 'vitals' && (
            <div className="space-y-3">
              <h3 className="font-bold text-slate-800">Recorded Physiological Vitals</h3>
              {patient.vitals.length === 0 ? (
                <div className="text-slate-400">No vital signs recorded.</div>
              ) : (
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="p-2.5">Date & Time</th>
                        <th className="p-2.5">BP (mmHg)</th>
                        <th className="p-2.5">Pulse (bpm)</th>
                        <th className="p-2.5">Temp (°C)</th>
                        <th className="p-2.5">SpO2 (%)</th>
                        <th className="p-2.5">Resp Rate</th>
                        <th className="p-2.5">BMI</th>
                        <th className="p-2.5">Recorded By</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {patient.vitals.map((v) => (
                        <tr key={v.id} className="hover:bg-slate-50">
                          <td className="p-2.5 font-medium text-slate-900">{v.recordedDate}</td>
                          <td className="p-2.5 font-bold font-mono text-slate-900">
                            {v.systolic}/{v.diastolic}
                          </td>
                          <td className="p-2.5 font-mono">{v.pulse}</td>
                          <td className="p-2.5 font-mono">{v.temperature}°C</td>
                          <td className="p-2.5 font-mono">{v.spo2}%</td>
                          <td className="p-2.5 font-mono">{v.respiratoryRate}/min</td>
                          <td className="p-2.5 font-mono">
                            {v.bmi ? `${v.bmi} (${v.weightKg}kg)` : '-'}
                          </td>
                          <td className="p-2.5 text-slate-500">{v.recordedBy}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Medications */}
          {activeTab === 'meds' && (
            <div className="space-y-3">
              <h3 className="font-bold text-slate-800">Prescription Orders</h3>
              {patient.medications.length === 0 ? (
                <div className="text-slate-400">No medications prescribed.</div>
              ) : (
                <div className="space-y-2">
                  {patient.medications.map((m) => (
                    <div
                      key={m.id}
                      className="p-3 bg-white rounded-xl border border-slate-200 flex items-start justify-between gap-4"
                    >
                      <div>
                        <div className="font-bold text-slate-900 text-sm">{m.drugName}</div>
                        <div className="text-slate-600 mt-0.5">
                          {m.dose} • {m.route} • {m.frequency} for {m.duration}
                        </div>
                        <div className="text-slate-500 italic text-[11px] mt-1">"{m.instructions}"</div>
                        <div className="text-[10px] text-slate-400 mt-1">
                          Prescribed: {m.prescribedDate} by {m.prescribedBy}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                          m.dispensedStatus === 'Dispensed'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-amber-100 text-amber-800 border border-amber-300'
                        }`}
                      >
                        {m.dispensedStatus}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: Labs */}
          {activeTab === 'labs' && (
            <div className="space-y-3">
              <h3 className="font-bold text-slate-800">Laboratory Investigations (OpenELIS)</h3>
              {patient.labOrders.length === 0 ? (
                <div className="text-slate-400">No laboratory tests ordered.</div>
              ) : (
                <div className="space-y-2">
                  {patient.labOrders.map((lab) => (
                    <div
                      key={lab.id}
                      className="p-3 bg-white rounded-xl border border-slate-200 flex items-start justify-between gap-4"
                    >
                      <div>
                        <div className="font-bold text-slate-900">{lab.testName}</div>
                        <div className="text-[11px] text-slate-500">
                          {lab.category} • Specimen: {lab.sampleType}
                        </div>
                        {lab.result && (
                          <div className="mt-1.5 flex items-center gap-2">
                            <span className="font-bold text-slate-900">
                              Result: {lab.result} {lab.unit}
                            </span>
                            {lab.isAbnormal && (
                              <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                                ABNORMAL
                              </span>
                            )}
                            <span className="text-slate-400 text-[10px]">
                              (Ref: {lab.referenceRange || 'Normal'})
                            </span>
                          </div>
                        )}
                        <div className="text-[10px] text-slate-400 mt-1">
                          Ordered: {lab.orderedDate} by {lab.orderedBy}
                          {lab.verifiedBy && ` • Verified by ${lab.verifiedBy}`}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                          lab.sampleStatus === 'Completed'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-amber-100 text-amber-800 border border-amber-300'
                        }`}
                      >
                        {lab.sampleStatus}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: Imaging */}
          {activeTab === 'imaging' && (
            <div className="space-y-3">
              <h3 className="font-bold text-slate-800">Radiology & PACS Examinations</h3>
              {patient.radiologyOrders.length === 0 ? (
                <div className="text-slate-400">No imaging procedures ordered.</div>
              ) : (
                <div className="space-y-2">
                  {patient.radiologyOrders.map((rad) => (
                    <div
                      key={rad.id}
                      className="p-3 bg-white rounded-xl border border-slate-200 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="font-bold text-slate-900">{rad.bodyPart} ({rad.modality})</div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            rad.status === 'Reported'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-amber-100 text-amber-800 border border-amber-300'
                          }`}
                        >
                          {rad.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Indication: <span className="text-slate-700">{rad.indication}</span> • Ordered by {rad.orderedBy} on {rad.orderedDate}
                      </div>
                      {rad.findings && (
                        <div className="p-2.5 bg-slate-50 rounded-lg text-slate-800 border border-slate-200">
                          <strong>Radiologist Findings:</strong> {rad.findings}
                          {rad.impression && <div className="mt-1 text-slate-900 font-semibold">Impression: {rad.impression}</div>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 6: Uploaded Documents & Media */}
          {activeTab === 'docs' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-800">
                    Digitized Patient Documents ({patient.documents?.length || 0})
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Scanned ID cards, external pathology sheets, consent forms, and referral slips
                  </p>
                </div>
                <button
                  onClick={() => {
                    setActivePatientId(patient.id);
                    setActiveApp('uploads');
                    setSummaryPatientModalId(null);
                  }}
                  className="px-3 py-1.5 bg-[#005f6b] hover:bg-[#004e58] text-white rounded-lg font-semibold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload New Document</span>
                </button>
              </div>

              {!patient.documents || patient.documents.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-200">
                  <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="font-semibold text-slate-700">No documents uploaded for this patient yet</p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Upload clinical notes, referral letters, or scanned IDs to persist in their EMR chart.
                  </p>
                  <button
                    onClick={() => {
                      setActivePatientId(patient.id);
                      setActiveApp('uploads');
                      setSummaryPatientModalId(null);
                    }}
                    className="mt-3 px-3 py-1.5 bg-teal-700 hover:bg-teal-800 text-white rounded-lg font-bold text-xs inline-flex items-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Document Now</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {patient.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="bg-white p-3 rounded-xl border border-slate-200 hover:border-teal-400 transition flex flex-col justify-between shadow-2xs group"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
                            {doc.category}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">{doc.fileSize}</span>
                        </div>
                        <h4 className="font-bold text-slate-900 text-xs line-clamp-1">{doc.title}</h4>
                        <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                          {doc.notes || doc.fileName}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-100 mt-2 flex items-center justify-between text-[10px] text-slate-400">
                        <span>{doc.uploadedDate}</span>
                        <button
                          onClick={() => {
                            setActivePatientId(patient.id);
                            setActiveApp('uploads');
                            setSummaryPatientModalId(null);
                          }}
                          className="font-bold text-teal-700 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <span>Open in Uploads</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-between items-center text-xs">
          <span className="text-slate-500">
            OpenMRS UUID: <code className="font-mono text-[11px]">8f3b2a-pat-{patient.id}</code>
          </span>
          <button
            onClick={() => setSummaryPatientModalId(null)}
            className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-semibold transition"
          >
            Close Chart
          </button>
        </div>
      </div>
    </div>
  );
};
