import React, { useState } from 'react';
import {
  Radiation,
  CheckCircle2,
  Clock,
  Eye,
  Search,
  Check,
  FileText,
  Camera,
  Activity,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import { RadiologyOrder } from '../types';

export const RadiologyApp: React.FC = () => {
  const {
    patients,
    completeRadiologyReport,
    currentUser,
    setSummaryPatientModalId,
  } = useHospital();

  const [activeTab, setActiveTab] = useState<'pending' | 'reported'>('pending');
  const [searchQuery, setSearchQuery] = useState('');

  // Finding entry modal
  const [selectedOrder, setSelectedOrder] = useState<RadiologyOrder | null>(null);
  const [findingText, setFindingText] = useState('');
  const [impressionText, setImpressionText] = useState('');

  // Collect all radiology orders
  const allRadiologyOrders: RadiologyOrder[] = patients.flatMap((p) => p.radiologyOrders);

  const filteredOrders = allRadiologyOrders.filter((o) => {
    const matchesSearch =
      !searchQuery.trim() ||
      o.bodyPart.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.patientId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.modality.toLowerCase().includes(searchQuery.toLowerCase());

    if (activeTab === 'pending') {
      return matchesSearch && o.status !== 'Reported';
    }
    return matchesSearch && o.status === 'Reported';
  });

  const handleOpenFindings = (order: RadiologyOrder) => {
    setSelectedOrder(order);
    setFindingText(order.findings || '');
    setImpressionText(order.impression || '');
  };

  const handleSaveFindings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !findingText.trim()) return;

    completeRadiologyReport(selectedOrder.id, findingText, impressionText || 'Completed study review.');
    setSelectedOrder(null);
  };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center font-bold">
            <Radiation className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 leading-tight">
                Bahmni Radiology & Imaging (PACS)
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-100 text-cyan-800 border border-cyan-300">
                DICOM / PACS Worklist
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Diagnostic imaging acquisition, X-ray / Ultrasound reviews, and radiologist diagnostic reporting
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'pending'
                ? 'bg-white text-cyan-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Imaging Worklist ({allRadiologyOrders.filter((o) => o.status !== 'Reported').length})
          </button>
          <button
            onClick={() => setActiveTab('reported')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'reported'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Reported Scans ({allRadiologyOrders.filter((o) => o.status === 'Reported').length})
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search imaging order by Body Part, Modality, Patient Name, or ID..."
            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-600"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <span className="font-semibold">
            {activeTab === 'pending' ? 'Pending Radiology Studies' : 'Completed Diagnostic Imaging Reports'}
          </span>
          <span>{filteredOrders.length} study/studies</span>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="py-16 text-center text-xs text-slate-400">
            No radiology studies found in this queue.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Patient</th>
                  <th className="py-2.5 px-3">Modality & Body Part</th>
                  <th className="py-2.5 px-3">Clinical Indication</th>
                  <th className="py-2.5 px-3">Ordered Date / By</th>
                  <th className="py-2.5 px-3">Status</th>
                  {activeTab === 'reported' && <th className="py-2.5 px-3">Findings & Impression</th>}
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-cyan-50/30 transition">
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{order.patientName}</div>
                      <div className="font-mono text-[10px] text-teal-800 font-bold">{order.patientId}</div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-900">{order.bodyPart}</div>
                      <span className="inline-block mt-0.5 px-2 py-0.2 rounded text-[10px] font-bold bg-cyan-50 text-cyan-800 border border-cyan-200">
                        {order.modality}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-600 max-w-xs">{order.indication || 'Routine Diagnostic Study'}</td>
                    <td className="py-3 px-3 text-slate-600">
                      <div>{order.orderedDate}</div>
                      <div className="text-[10px] text-slate-400">By {order.orderedBy}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          order.status === 'Reported'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-amber-100 text-amber-800 border border-amber-300'
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    {activeTab === 'reported' && (
                      <td className="py-3 px-3 text-slate-800 max-w-xs">
                        <div className="font-medium truncate">{order.findings}</div>
                        {order.impression && (
                          <div className="text-[10px] text-slate-500 truncate">
                            Imp: {order.impression}
                          </div>
                        )}
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          Reported: {order.reportedDate} by {order.reportedBy}
                        </div>
                      </td>
                    )}
                    <td className="py-3 px-3 text-right space-x-1.5 whitespace-nowrap">
                      {order.status !== 'Reported' ? (
                        <button
                          onClick={() => handleOpenFindings(order)}
                          className="px-2.5 py-1 bg-cyan-700 hover:bg-cyan-800 text-white rounded text-xs font-semibold transition inline-flex items-center gap-1"
                        >
                          <FileText className="w-3 h-3" />
                          <span>Report Findings</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => handleOpenFindings(order)}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-medium transition inline-flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          <span>View Report</span>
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

      {/* Radiologist Report & Findings Entry Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Radiation className="w-5 h-5 text-cyan-600" />
                  Radiology Examination Report
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Body Part: <strong className="text-slate-800">{selectedOrder.bodyPart}</strong> ({selectedOrder.modality})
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

            {/* Simulated PACS Scan Viewer Preview */}
            <div className="p-4 bg-slate-950 rounded-xl text-white font-mono text-xs flex flex-col items-center justify-center space-y-2 border border-slate-800">
              <Camera className="w-8 h-8 text-cyan-400 animate-pulse" />
              <div className="text-center">
                <span className="text-cyan-300 font-bold block text-sm">
                  [PACS DICOM VIEWER - {selectedOrder.modality.toUpperCase()}]
                </span>
                <span className="text-[10px] text-slate-400">
                  Study UID: 1.2.840.113619.2.{selectedOrder.id} • Body: {selectedOrder.bodyPart}
                </span>
              </div>
              <div className="px-3 py-1 bg-slate-800/80 rounded text-[11px] text-slate-300">
                High-Resolution DICOM Image Acquired • Ready for Diagnostic Interpretation
              </div>
            </div>

            <form onSubmit={handleSaveFindings} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Radiologist Clinical Findings <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={findingText}
                  onChange={(e) => setFindingText(e.target.value)}
                  placeholder="e.g., Bilateral lung fields clear. Cardiac silhouette is normal in size and configuration. No focal consolidation, pneumothorax, or pleural effusion noted."
                  className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-cyan-600 leading-relaxed font-sans"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Diagnostic Impression / Conclusion
                </label>
                <input
                  type="text"
                  value={impressionText}
                  onChange={(e) => setImpressionText(e.target.value)}
                  placeholder="e.g., Normal chest radiograph. No acute cardiopulmonary disease."
                  className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:border-cyan-600 font-sans"
                />
              </div>

              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 flex justify-between items-center text-[11px] text-slate-500">
                <span>Reporting Radiologist: <strong>{currentUser.name}</strong></span>
                <span>Date: {new Date().toISOString().split('T')[0]}</span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="px-3 py-1.5 border border-slate-300 rounded-lg text-slate-600 font-semibold hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-cyan-700 hover:bg-cyan-800 text-white rounded-lg font-bold shadow-xs transition flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Verify & Publish PACS Report</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
