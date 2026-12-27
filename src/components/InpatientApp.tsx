import React, { useState } from 'react';
import {
  BedDouble,
  Users,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  LogOut,
  RefreshCw,
  Plus,
  Activity,
  HeartPulse,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import { Bed, Ward } from '../types';

export const InpatientApp: React.FC = () => {
  const {
    wards,
    patients,
    dischargeBed,
    transferBed,
    admitToBed,
    setActivePatientId,
    setActiveApp,
    setSummaryPatientModalId,
  } = useHospital();

  const [activeWardId, setActiveWardId] = useState<string>(wards[0]?.id || '');
  const [selectedBed, setSelectedBed] = useState<Bed | null>(null);

  // Transfer modal
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [transferTargetWardId, setTransferTargetWardId] = useState<string>(wards[0]?.id || '');
  const [transferTargetBedNumber, setTransferTargetBedNumber] = useState<string>('');

  // Admit modal from vacant bed
  const [showAdmitFromBedModal, setShowAdmitFromBedModal] = useState(false);
  const [admitCandidatePatientId, setAdmitCandidatePatientId] = useState<string>('');

  const currentWard = wards.find((w) => w.id === activeWardId) || wards[0];

  const totalBeds = wards.reduce((acc, w) => acc + w.beds.length, 0);
  const totalOccupied = wards.reduce(
    (acc, w) => acc + w.beds.filter((b) => b.status === 'Occupied').length,
    0
  );
  const overallOccupancyPct = Math.round((totalOccupied / (totalBeds || 1)) * 100);

  // Patients who do not yet have a bed assigned
  const unassignedPatients = patients.filter((p) => !p.assignedBed);

  const handleOpenTransfer = (bed: Bed) => {
    setSelectedBed(bed);
    setTransferTargetWardId(currentWard.id);
    setTransferTargetBedNumber('');
    setShowTransferModal(true);
  };

  const handleExecuteTransfer = () => {
    if (!selectedBed || !selectedBed.patientId || !transferTargetBedNumber) return;
    transferBed(selectedBed.patientId, transferTargetWardId, transferTargetBedNumber);
    setShowTransferModal(false);
    setSelectedBed(null);
  };

  const handleExecuteDischarge = (bed: Bed) => {
    if (!bed.patientId) return;
    dischargeBed(bed.patientId);
    setSelectedBed(null);
  };

  const handleOpenAdmitToBed = (bed: Bed) => {
    setSelectedBed(bed);
    setAdmitCandidatePatientId(unassignedPatients[0]?.id || '');
    setShowAdmitFromBedModal(true);
  };

  const handleConfirmAdmitFromBed = () => {
    if (!selectedBed || !admitCandidatePatientId) return;
    admitToBed(admitCandidatePatientId, currentWard.id, selectedBed.bedNumber);
    setShowAdmitFromBedModal(false);
    setSelectedBed(null);
  };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold">
            <BedDouble className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 leading-tight">
                Bahmni Inpatient Bed Management (IPD)
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-300">
                ADT & Census
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Visual bed layout, admissions, bed transfers, ward rounds & discharge workflows
            </p>
          </div>
        </div>

        {/* Global Ward Census Pill */}
        <div className="flex items-center gap-4 bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs">
          <div>
            <span className="text-[10px] text-slate-400 font-semibold uppercase block">Hospital Census</span>
            <span className="font-bold text-slate-900">
              {totalOccupied} / {totalBeds} Beds Occupied
            </span>
          </div>
          <div className="h-8 w-px bg-slate-200" />
          <div>
            <span className="text-[10px] text-slate-400 font-semibold uppercase block">Occupancy Rate</span>
            <span className={`font-mono font-bold ${overallOccupancyPct > 80 ? 'text-amber-600' : 'text-emerald-700'}`}>
              {overallOccupancyPct}%
            </span>
          </div>
        </div>
      </div>

      {/* Ward Switcher Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {wards.map((ward) => {
          const occupied = ward.beds.filter((b) => b.status === 'Occupied').length;
          const isCurrent = ward.id === currentWard.id;
          return (
            <button
              key={ward.id}
              onClick={() => setActiveWardId(ward.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition shrink-0 flex items-center gap-2.5 border ${
                isCurrent
                  ? 'bg-indigo-700 text-white border-indigo-700 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span>{ward.name}</span>
              <span
                className={`px-1.5 py-0.2 rounded text-[10px] font-mono ${
                  isCurrent ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {occupied}/{ward.beds.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Ward Status Overview */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">{currentWard.name} Bed Layout</h2>
            <p className="text-xs text-slate-500">Department: {currentWard.type} • Total Capacity: {currentWard.totalBeds} Beds</p>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5 text-slate-600">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span>Occupied</span>
            </span>
            <span className="flex items-center gap-1.5 text-slate-600">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Available</span>
            </span>
            <span className="flex items-center gap-1.5 text-slate-600">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span>Cleaning/Reserved</span>
            </span>
          </div>
        </div>

        {/* Beds Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {currentWard.beds.map((bed) => {
            const isOccupied = bed.status === 'Occupied';
            const isAvailable = bed.status === 'Available';

            return (
              <div
                key={bed.id}
                className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                  isOccupied
                    ? 'bg-white border-slate-200 hover:border-indigo-400 shadow-xs'
                    : isAvailable
                    ? 'bg-emerald-50/40 border-emerald-200 hover:border-emerald-400'
                    : 'bg-amber-50/40 border-amber-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono font-bold text-sm text-slate-900 flex items-center gap-1.5">
                      <BedDouble className={`w-4 h-4 ${isOccupied ? 'text-indigo-600' : isAvailable ? 'text-emerald-600' : 'text-amber-600'}`} />
                      Bed {bed.bedNumber}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isOccupied
                          ? 'bg-rose-100 text-rose-800'
                          : isAvailable
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {bed.status}
                    </span>
                  </div>

                  {isOccupied ? (
                    <div className="space-y-1 text-xs">
                      <div className="font-bold text-slate-900 text-sm">{bed.patientName}</div>
                      <div className="text-[11px] text-slate-500 font-mono">ID: {bed.patientId} • {bed.gender}</div>
                      <div className="text-[11px] text-slate-600 font-medium">
                        <strong>Diagnosis:</strong> {bed.diagnosis || 'Inpatient care'}
                      </div>
                      <div className="text-[10px] text-slate-400 pt-1">
                        Admitted: {bed.admittedDate} • Dr: {bed.attendingPhysician}
                      </div>
                    </div>
                  ) : isAvailable ? (
                    <div className="py-4 text-center text-xs text-emerald-800 font-medium">
                      Bed is sanitized and ready for patient admission.
                    </div>
                  ) : (
                    <div className="py-4 text-center text-xs text-amber-800 font-medium">
                      Bed scheduled for decontamination / housekeeping.
                    </div>
                  )}
                </div>

                {/* Bed Card Actions */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  {isOccupied ? (
                    <>
                      <button
                        onClick={() => {
                          if (bed.patientId) {
                            setActivePatientId(bed.patientId);
                            setSummaryPatientModalId(bed.patientId);
                          }
                        }}
                        className="text-[#005f6b] hover:text-[#004e58] font-bold"
                      >
                        Clinical Chart
                      </button>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenTransfer(bed)}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-medium text-[11px]"
                          title="Transfer Bed"
                        >
                          Transfer
                        </button>
                        <button
                          onClick={() => handleExecuteDischarge(bed)}
                          className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded font-semibold text-[11px]"
                          title="Discharge Patient"
                        >
                          Discharge
                        </button>
                      </div>
                    </>
                  ) : isAvailable ? (
                    <button
                      onClick={() => handleOpenAdmitToBed(bed)}
                      className="w-full py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded font-semibold flex items-center justify-center gap-1 text-xs transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Admit Patient to Bed</span>
                    </button>
                  ) : (
                    <span className="text-[11px] text-amber-700">Under Housekeeping</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bed Transfer Modal */}
      {showTransferModal && selectedBed && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <RefreshCw className="w-5 h-5 text-indigo-600" />
                  Transfer Patient Bed
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Patient: {selectedBed.patientName} (Currently in Bed {selectedBed.bedNumber})
                </p>
              </div>
              <button
                onClick={() => setShowTransferModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Destination Ward</label>
                <select
                  value={transferTargetWardId}
                  onChange={(e) => {
                    setTransferTargetWardId(e.target.value);
                    setTransferTargetBedNumber('');
                  }}
                  className="w-full p-2 border border-slate-300 rounded-lg outline-none bg-white focus:border-indigo-600"
                >
                  {wards.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Target Vacant Bed</label>
                <select
                  value={transferTargetBedNumber}
                  onChange={(e) => setTransferTargetBedNumber(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg outline-none bg-white focus:border-indigo-600"
                >
                  <option value="">-- Choose Vacant Bed --</option>
                  {wards
                    .find((w) => w.id === transferTargetWardId)
                    ?.beds.filter((b) => b.status === 'Available')
                    .map((b) => (
                      <option key={b.bedNumber} value={b.bedNumber}>
                        Bed {b.bedNumber}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3">
              <button
                onClick={() => setShowTransferModal(false)}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-slate-600 font-semibold hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                disabled={!transferTargetBedNumber}
                onClick={handleExecuteTransfer}
                className="px-4 py-1.5 bg-indigo-700 hover:bg-indigo-800 disabled:opacity-50 text-white rounded-lg font-bold transition"
              >
                Confirm Bed Transfer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admit Patient from Vacant Bed Modal */}
      {showAdmitFromBedModal && selectedBed && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <BedDouble className="w-5 h-5 text-emerald-600" />
                  Admit Patient to Bed {selectedBed.bedNumber}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Ward: {currentWard.name}</p>
              </div>
              <button
                onClick={() => setShowAdmitFromBedModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <label className="block font-semibold text-slate-700">
                Select Patient Awaiting Inpatient Bed
              </label>
              {unassignedPatients.length === 0 ? (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded text-slate-500 text-xs">
                  All current hospital patients already have assigned beds. Register a new patient or triage from OPD.
                </div>
              ) : (
                <select
                  value={admitCandidatePatientId}
                  onChange={(e) => setAdmitCandidatePatientId(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg outline-none bg-white focus:border-emerald-600"
                >
                  {unassignedPatients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.givenName} {p.familyName} ({p.id}) - {p.gender}, {p.age}y
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3">
              <button
                onClick={() => setShowAdmitFromBedModal(false)}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-slate-600 font-semibold hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                disabled={!admitCandidatePatientId}
                onClick={handleConfirmAdmitFromBed}
                className="px-4 py-1.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-lg font-bold transition"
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
