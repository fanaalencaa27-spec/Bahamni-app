import React, { useState } from 'react';
import {
  FlaskConical,
  CheckCircle2,
  AlertCircle,
  Clock,
  Search,
  Filter,
  FileCheck,
  Syringe,
  Microscope,
  Check,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import { LabOrder } from '../types';

export const LaboratoryApp: React.FC = () => {
  const {
    patients,
    updateLabSampleStatus,
    enterLabResult,
    verifyLabResult,
    currentUser,
    setSummaryPatientModalId,
  } = useHospital();

  const [activeTab, setActiveTab] = useState<'pending' | 'in_analysis' | 'completed'>('pending');
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Result entry modal
  const [selectedOrder, setSelectedOrder] = useState<LabOrder | null>(null);
  const [resultVal, setResultVal] = useState('');
  const [unitVal, setUnitVal] = useState('');
  const [refRangeVal, setRefRangeVal] = useState('');
  const [isAbnormalFlag, setIsAbnormalFlag] = useState(false);

  // Collect all lab orders across all patients
  const allOrders: LabOrder[] = patients.flatMap((p) => p.labOrders);

  const filteredOrders = allOrders.filter((o) => {
    const matchesCategory = filterCategory === 'All' || o.category === filterCategory;
    const matchesSearch =
      !searchQuery.trim() ||
      o.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.patientId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.testName.toLowerCase().includes(searchQuery.toLowerCase());

    if (activeTab === 'pending') {
      return matchesCategory && matchesSearch && o.sampleStatus === 'Sample Needed';
    }
    if (activeTab === 'in_analysis') {
      return (
        matchesCategory &&
        matchesSearch &&
        (o.sampleStatus === 'Sample Collected' || o.sampleStatus === 'In Analysis')
      );
    }
    return matchesCategory && matchesSearch && o.sampleStatus === 'Completed';
  });

  const handleOpenResultModal = (order: LabOrder) => {
    setSelectedOrder(order);
    setResultVal(order.result || '');
    setUnitVal(order.unit || '');
    setRefRangeVal(order.referenceRange || '');
    setIsAbnormalFlag(order.isAbnormal || false);
  };

  const handleSaveResult = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !resultVal.trim()) return;

    enterLabResult(selectedOrder.id, resultVal, isAbnormalFlag, refRangeVal, unitVal);
    setSelectedOrder(null);
  };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 leading-tight">
                OpenELIS Laboratory Diagnostic Module
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                LIMS Integrated
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Sample phlebotomy tracking, specimen worklist, qualitative/quantitative result entry & verification
            </p>
          </div>
        </div>

        {/* Tab pills */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'pending'
                ? 'bg-white text-amber-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sample Phlebotomy ({allOrders.filter((o) => o.sampleStatus === 'Sample Needed').length})
          </button>
          <button
            onClick={() => setActiveTab('in_analysis')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'in_analysis'
                ? 'bg-white text-amber-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Testing Worklist ({allOrders.filter((o) => o.sampleStatus === 'Sample Collected' || o.sampleStatus === 'In Analysis').length})
          </button>
          <button
            onClick={() => setActiveTab('completed')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'completed'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Completed & Verified ({allOrders.filter((o) => o.sampleStatus === 'Completed').length})
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-xs flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search specimen by Test Name, Patient Name, or Identifier..."
            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          {['All', 'Microbiology', 'Biochemistry', 'Hematology', 'Urinalysis'].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border shrink-0 transition ${
                filterCategory === cat
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Orders List Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <span className="font-semibold">
            {activeTab === 'pending'
              ? 'Specimens Awaiting Collection'
              : activeTab === 'in_analysis'
              ? 'Laboratory Bench Worklist'
              : 'Validated Diagnostic Lab Reports'}
          </span>
          <span>{filteredOrders.length} records</span>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="py-16 text-center text-xs text-slate-400">
            No lab orders found for this view.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Patient</th>
                  <th className="py-2.5 px-3">Test Name & Category</th>
                  <th className="py-2.5 px-3">Sample Specimen</th>
                  <th className="py-2.5 px-3">Ordered Date / By</th>
                  <th className="py-2.5 px-3">Status</th>
                  {activeTab === 'completed' && <th className="py-2.5 px-3">Result / Interpretation</th>}
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-amber-50/30 transition">
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{order.patientName}</div>
                      <div className="font-mono text-[10px] text-teal-800 font-bold">{order.patientId}</div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-900">{order.testName}</div>
                      <div className="text-[10px] text-slate-500">{order.category}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium text-[11px]">
                        {order.sampleType}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-600">
                      <div>{order.orderedDate}</div>
                      <div className="text-[10px] text-slate-400">By {order.orderedBy}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          order.sampleStatus === 'Completed'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : order.sampleStatus === 'In Analysis' || order.sampleStatus === 'Sample Collected'
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'bg-rose-100 text-rose-800 border border-rose-300'
                        }`}
                      >
                        {order.sampleStatus}
                      </span>
                    </td>

                    {activeTab === 'completed' && (
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-bold ${
                              order.isAbnormal ? 'text-rose-600' : 'text-slate-900'
                            }`}
                          >
                            {order.result} {order.unit}
                          </span>
                          {order.isAbnormal && (
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                              ABNORMAL
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Ref: {order.referenceRange || 'Normal'} • Verified by {order.verifiedBy}
                        </div>
                      </td>
                    )}

                    <td className="py-3 px-3 text-right space-x-1.5 whitespace-nowrap">
                      {order.sampleStatus === 'Sample Needed' && (
                        <button
                          onClick={() => updateLabSampleStatus(order.id, 'Sample Collected')}
                          className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded text-xs font-semibold transition flex-inline items-center gap-1"
                        >
                          <Syringe className="w-3 h-3 inline mr-1" />
                          Collect Specimen
                        </button>
                      )}

                      {(order.sampleStatus === 'Sample Collected' || order.sampleStatus === 'In Analysis') && (
                        <button
                          onClick={() => handleOpenResultModal(order)}
                          className="px-2.5 py-1 bg-[#005f6b] hover:bg-[#004e58] text-white rounded text-xs font-semibold transition"
                        >
                          Enter Result
                        </button>
                      )}

                      <button
                        onClick={() => setSummaryPatientModalId(order.patientId)}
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

      {/* Enter Result Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Microscope className="w-5 h-5 text-amber-600" />
                  Enter Diagnostic Result
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Test: <strong className="text-slate-800">{selectedOrder.testName}</strong> ({selectedOrder.category})
                </p>
                <p className="text-xs text-slate-500">
                  Patient: {selectedOrder.patientName} ({selectedOrder.patientId})
                </p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveResult} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Test Value / Observation Result <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={resultVal}
                  onChange={(e) => setResultVal(e.target.value)}
                  placeholder="e.g. 184 or Negative or 13.5"
                  className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:border-amber-600 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Unit of Measurement</label>
                  <input
                    type="text"
                    value={unitVal}
                    onChange={(e) => setUnitVal(e.target.value)}
                    placeholder="e.g. mg/dL, g/dL"
                    className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:border-amber-600"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Reference Range</label>
                  <input
                    type="text"
                    value={refRangeVal}
                    onChange={(e) => setRefRangeVal(e.target.value)}
                    placeholder="e.g. 70 - 100"
                    className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:border-amber-600"
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-slate-800">Abnormal / Critical Flag</div>
                  <div className="text-[11px] text-slate-500">Mark if result falls outside normal physiological range</div>
                </div>
                <input
                  type="checkbox"
                  checked={isAbnormalFlag}
                  onChange={(e) => setIsAbnormalFlag(e.target.checked)}
                  className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="px-3 py-1.5 border border-slate-300 rounded-lg text-slate-600 font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold shadow-xs transition flex items-center gap-1"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Verify & Commit Result</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
