import React, { useState } from 'react';
import {
  Pill,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Search,
  Check,
  Printer,
  Package,
  Boxes,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import { FORMULARY_DRUGS } from '../data/mockData';
import { Medication, Patient } from '../types';

export const PharmacyApp: React.FC = () => {
  const {
    patients,
    dispenseMedication,
    currentUser,
    setSummaryPatientModalId,
  } = useHospital();

  const [activeTab, setActiveTab] = useState<'pending' | 'dispensed' | 'stock'>('pending');
  const [searchFilter, setSearchFilter] = useState('');

  // Selected item for dispensing dialog
  const [dispensingItem, setDispensingItem] = useState<{
    patient: Patient;
    medication: Medication;
  } | null>(null);

  const [dispenseSuccessNotice, setDispenseSuccessNotice] = useState<string | null>(null);

  // Collate all medications with patient context
  const patientMedList: { patient: Patient; medication: Medication }[] = [];
  patients.forEach((p) => {
    p.medications.forEach((m) => {
      patientMedList.push({ patient: p, medication: m });
    });
  });

  const filteredMeds = patientMedList.filter(({ patient, medication }) => {
    const matchesSearch =
      !searchFilter.trim() ||
      medication.drugName.toLowerCase().includes(searchFilter.toLowerCase()) ||
      patient.givenName.toLowerCase().includes(searchFilter.toLowerCase()) ||
      patient.familyName.toLowerCase().includes(searchFilter.toLowerCase()) ||
      patient.id.toLowerCase().includes(searchFilter.toLowerCase());

    if (activeTab === 'pending') {
      return matchesSearch && medication.dispensedStatus === 'Pending';
    }
    if (activeTab === 'dispensed') {
      return matchesSearch && medication.dispensedStatus === 'Dispensed';
    }
    return matchesSearch;
  });

  const handleConfirmDispense = () => {
    if (!dispensingItem) return;
    dispenseMedication(dispensingItem.patient.id, dispensingItem.medication.id);
    setDispenseSuccessNotice(
      `Successfully dispensed ${dispensingItem.medication.drugName} to ${dispensingItem.patient.givenName} ${dispensingItem.patient.familyName}.`
    );
    setDispensingItem(null);
    setTimeout(() => setDispenseSuccessNotice(null), 3500);
  };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center font-bold">
            <Pill className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 leading-tight">
                Bahmni Pharmacy & Dispensary
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                Dispensary Active
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Electronic prescription fulfillment, inventory stock levels, and drug dispensing labels
            </p>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'pending'
                ? 'bg-white text-rose-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Prescriptions to Dispense ({patientMedList.filter((x) => x.medication.dispensedStatus === 'Pending').length})
          </button>
          <button
            onClick={() => setActiveTab('dispensed')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'dispensed'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Dispensed Log ({patientMedList.filter((x) => x.medication.dispensedStatus === 'Dispensed').length})
          </button>
          <button
            onClick={() => setActiveTab('stock')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'stock'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Formulary Stock Inventory
          </button>
        </div>
      </div>

      {dispenseSuccessNotice && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{dispenseSuccessNotice}</span>
        </div>
      )}

      {/* View 1 & 2: Prescription List */}
      {activeTab !== 'stock' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-xs">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Search prescription by Drug Name, Patient Name, or ID..."
                className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600"
              />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
              <span className="font-semibold">
                {activeTab === 'pending' ? 'Pending Prescription Queue' : 'Dispensation Records'}
              </span>
              <span>{filteredMeds.length} items</span>
            </div>

            {filteredMeds.length === 0 ? (
              <div className="py-16 text-center text-xs text-slate-400">
                {activeTab === 'pending'
                  ? 'No medications currently waiting to be dispensed.'
                  : 'No dispensed history records match filter.'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">Patient</th>
                      <th className="py-2.5 px-3">Prescribed Drug & Strength</th>
                      <th className="py-2.5 px-3">Route / Frequency / Duration</th>
                      <th className="py-2.5 px-3">Prescribing Physician</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredMeds.map(({ patient, medication }) => (
                      <tr key={medication.id} className="hover:bg-rose-50/30 transition">
                        <td className="py-3 px-3">
                          <div className="font-bold text-slate-900">
                            {patient.givenName} {patient.familyName}
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="font-mono text-[10px] text-teal-800 font-bold">{patient.id}</span>
                            <span className="text-[10px] text-slate-400">{patient.age}y • {patient.gender}</span>
                          </div>
                          {patient.allergies.length > 0 && (
                            <div className="inline-flex items-center gap-1 mt-1 text-[10px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.2 rounded border border-rose-200">
                              <AlertTriangle className="w-2.5 h-2.5" />
                              Allergy: {patient.allergies.join(', ')}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-bold text-slate-900">{medication.drugName}</div>
                          <div className="text-[10px] text-slate-500 font-mono">Dose: {medication.dose}</div>
                        </td>
                        <td className="py-3 px-3 text-slate-700">
                          <div>{medication.route} • {medication.frequency}</div>
                          <div className="text-[10px] text-slate-500">
                            Duration: {medication.duration} ({medication.instructions})
                          </div>
                        </td>
                        <td className="py-3 px-3 text-slate-600">
                          <div>{medication.prescribedBy}</div>
                          <div className="text-[10px] text-slate-400">{medication.prescribedDate}</div>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              medication.dispensedStatus === 'Dispensed'
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : 'bg-amber-100 text-amber-800 border border-amber-300'
                            }`}
                          >
                            {medication.dispensedStatus}
                          </span>
                          {medication.dispensedDate && (
                            <div className="text-[10px] text-slate-400 mt-0.5">
                              {medication.dispensedDate}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right space-x-1.5 whitespace-nowrap">
                          {medication.dispensedStatus === 'Pending' ? (
                            <button
                              onClick={() => setDispensingItem({ patient, medication })}
                              className="px-3 py-1 bg-rose-700 hover:bg-rose-800 text-white rounded text-xs font-semibold transition inline-flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Dispense</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => setDispensingItem({ patient, medication })}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-medium transition inline-flex items-center gap-1"
                            >
                              <Printer className="w-3 h-3" />
                              <span>Label</span>
                            </button>
                          )}
                          <button
                            onClick={() => setSummaryPatientModalId(patient.id)}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-medium transition"
                          >
                            Chart
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* View 3: Formulary Stock Inventory */}
      {activeTab === 'stock' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Hospital Formulary Stock Inventory</h3>
              <p className="text-xs text-slate-500">Live quantity on-hand in main dispensary store</p>
            </div>
            <span className="text-xs font-semibold text-slate-600">{FORMULARY_DRUGS.length} Items</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
            {FORMULARY_DRUGS.map((drug) => (
              <div
                key={drug.name}
                className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-start justify-between"
              >
                <div>
                  <div className="font-bold text-xs text-slate-900">{drug.name}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {drug.strength} • {drug.route}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">
                    Standard: {drug.defaultFreq}
                  </div>
                </div>
                <div className="text-right">
                  <span
                    className={`font-mono font-bold text-sm px-2 py-0.5 rounded ${
                      drug.stock < 50
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {drug.stock}
                  </span>
                  <div className="text-[10px] text-slate-400 mt-1">Units In Stock</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Dispense Verification & Patient Label Modal */}
      {dispensingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Pill className="w-5 h-5 text-rose-600" />
                  Prescription Dispensing & Label Check
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Patient: <strong className="text-slate-800">{dispensingItem.patient.givenName} {dispensingItem.patient.familyName}</strong> ({dispensingItem.patient.id})
                </p>
              </div>
              <button
                onClick={() => setDispensingItem(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            {/* Allergy warning if present */}
            {dispensingItem.patient.allergies.length > 0 && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-center gap-2 text-xs text-rose-800">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>
                  <strong>Allergy Precaution:</strong> Patient is allergic to{' '}
                  {dispensingItem.patient.allergies.join(', ')}. Please verify cross-reactivity.
                </span>
              </div>
            )}

            {/* Simulated Printed Dosage Label */}
            <div className="p-4 bg-amber-50/70 border-2 border-dashed border-amber-300 rounded-xl space-y-2 text-xs">
              <div className="flex items-center justify-between border-b border-amber-200/80 pb-2">
                <span className="font-bold text-amber-900 uppercase tracking-wide">
                  Bahmni Pharmacy Dispensary Label
                </span>
                <span className="text-[10px] text-amber-800 font-mono">
                  Rx #{dispensingItem.medication.id.slice(-6)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-amber-950">
                <div>
                  <span className="text-[10px] text-amber-700 block">Patient Name:</span>
                  <span className="font-bold">
                    {dispensingItem.patient.givenName} {dispensingItem.patient.familyName}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-amber-700 block">Hospital ID:</span>
                  <span className="font-mono font-bold">{dispensingItem.patient.id}</span>
                </div>
              </div>

              <div className="pt-1">
                <div className="text-sm font-bold text-amber-950">
                  {dispensingItem.medication.drugName} ({dispensingItem.medication.dose})
                </div>
                <div className="text-xs text-amber-900 font-semibold mt-1">
                  DIRECTIONS: Take {dispensingItem.medication.route} — {dispensingItem.medication.frequency} for {dispensingItem.medication.duration}.
                </div>
                <div className="text-[11px] text-amber-800 italic mt-0.5">
                  "{dispensingItem.medication.instructions}"
                </div>
              </div>

              <div className="border-t border-amber-200/80 pt-2 flex items-center justify-between text-[10px] text-amber-700">
                <span>Prescribed by: {dispensingItem.medication.prescribedBy}</span>
                <span>Date: {new Date().toISOString().split('T')[0]}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-[11px] text-slate-500">
                Dispenser: {currentUser.name}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDispensingItem(null)}
                  className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Close
                </button>
                {dispensingItem.medication.dispensedStatus === 'Pending' && (
                  <button
                    onClick={handleConfirmDispense}
                    className="px-4 py-1.5 bg-rose-700 hover:bg-rose-800 text-white rounded-lg text-xs font-bold shadow-xs transition flex items-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Confirm & Dispense Medication</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
