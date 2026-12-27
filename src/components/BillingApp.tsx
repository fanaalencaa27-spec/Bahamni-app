import React, { useState } from 'react';
import {
  CreditCard,
  Receipt,
  CheckCircle2,
  Clock,
  Printer,
  Plus,
  Search,
  DollarSign,
  Wallet,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import { Invoice } from '../types';

export const BillingApp: React.FC = () => {
  const {
    invoices,
    patients,
    createInvoice,
    payInvoice,
    currentUser,
    setSummaryPatientModalId,
  } = useHospital();

  const [activeTab, setActiveTab] = useState<'pending' | 'paid' | 'all'>('pending');
  const [searchQuery, setSearchQuery] = useState('');

  // Payment settle modal
  const [payingInvoice, setPayingInvoice] = useState<Invoice | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<Invoice['paymentMethod']>('Cash');

  // New Invoice Modal
  const [showNewBillModal, setShowNewBillModal] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id || '');
  const [lineItems, setLineItems] = useState([
    { description: 'OPD Clinical Consultation Fee', category: 'Consultation' as const, quantity: 1, unitPrice: 50 },
  ]);

  // Printable receipt preview
  const [receiptInvoice, setReceiptInvoice] = useState<Invoice | null>(null);

  const filteredInvoices = invoices.filter((inv) => {
    const matchesSearch =
      !searchQuery.trim() ||
      inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.patientId.toLowerCase().includes(searchQuery.toLowerCase());

    if (activeTab === 'pending') return matchesSearch && inv.status === 'Pending';
    if (activeTab === 'paid') return matchesSearch && inv.status === 'Paid';
    return matchesSearch;
  });

  const totalPendingAmount = invoices
    .filter((i) => i.status === 'Pending')
    .reduce((sum, i) => sum + i.balanceDue, 0);

  const totalCollectedAmount = invoices
    .filter((i) => i.status === 'Paid')
    .reduce((sum, i) => sum + i.amountPaid, 0);

  const handleAddLineItem = () => {
    setLineItems([
      ...lineItems,
      { description: 'Medication or Investigation Charge', category: 'Laboratory', quantity: 1, unitPrice: 30 },
    ]);
  };

  const handleRemoveLineItem = (index: number) => {
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const handleCreateInvoiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId || lineItems.length === 0) return;
    createInvoice(selectedPatientId, lineItems);
    setShowNewBillModal(false);
    setLineItems([{ description: 'OPD Clinical Consultation Fee', category: 'Consultation', quantity: 1, unitPrice: 50 }]);
  };

  const handleSettlePayment = () => {
    if (!payingInvoice) return;
    payInvoice(payingInvoice.id, paymentMethod);
    setReceiptInvoice({ ...payingInvoice, status: 'Paid', paymentMethod, amountPaid: payingInvoice.grandTotal, balanceDue: 0 });
    setPayingInvoice(null);
  };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 leading-tight">
                Bahmni Billing & Cashier Service
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                Odoo / ERP Billing
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Generate itemized medical invoices, process fee collections, and issue official patient receipts
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowNewBillModal(true)}
          className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold shadow-xs transition flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Invoice</span>
        </button>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Outstanding Receivables</span>
            <span className="text-xl font-mono font-bold text-amber-700">GH₵ {totalPendingAmount}</span>
            <span className="text-[11px] text-slate-500 block mt-0.5">
              {invoices.filter((i) => i.status === 'Pending').length} Pending Bills
            </span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Revenue Settled (Today)</span>
            <span className="text-xl font-mono font-bold text-emerald-700">GH₵ {totalCollectedAmount}</span>
            <span className="text-[11px] text-slate-500 block mt-0.5">
              {invoices.filter((i) => i.status === 'Paid').length} Paid Invoices
            </span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-slate-50 text-slate-700 flex items-center justify-center font-bold">
            <Receipt className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Total Generated Invoices</span>
            <span className="text-xl font-mono font-bold text-slate-900">{invoices.length}</span>
            <span className="text-[11px] text-slate-500 block mt-0.5">Active fiscal cycle</span>
          </div>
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
            placeholder="Search invoice by Invoice #, Patient Name, or Hospital ID..."
            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
          />
        </div>

        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'pending'
                ? 'bg-white text-amber-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Pending Payment
          </button>
          <button
            onClick={() => setActiveTab('paid')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'paid'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Settled / Paid
          </button>
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Invoices
          </button>
        </div>
      </div>

      {/* Invoices List */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <span className="font-semibold">Patient Hospital Accounts</span>
          <span>{filteredInvoices.length} invoices found</span>
        </div>

        {filteredInvoices.length === 0 ? (
          <div className="py-16 text-center text-xs text-slate-400">
            No invoices match the selected filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Invoice Number</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Patient</th>
                  <th className="py-2.5 px-3">Line Items</th>
                  <th className="py-2.5 px-3">Grand Total</th>
                  <th className="py-2.5 px-3">Payment Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-emerald-50/30 transition">
                    <td className="py-3 px-3 font-mono font-bold text-emerald-900 flex items-center gap-1.5">
                      <Receipt className="w-3.5 h-3.5 text-emerald-600" />
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-3 px-3 text-slate-600">{inv.date}</td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{inv.patientName}</div>
                      <div className="font-mono text-[10px] text-teal-800 font-bold">{inv.patientId}</div>
                    </td>
                    <td className="py-3 px-3 text-slate-600 max-w-xs truncate">
                      {inv.items.map((i) => i.description).join(', ')}
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-slate-900">
                      GH₵ {inv.grandTotal}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          inv.status === 'Paid'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-amber-100 text-amber-800 border border-amber-300'
                        }`}
                      >
                        {inv.status}
                        {inv.paymentMethod && ` (${inv.paymentMethod})`}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right space-x-1.5 whitespace-nowrap">
                      {inv.status === 'Pending' ? (
                        <button
                          onClick={() => setPayingInvoice(inv)}
                          className="px-3 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-xs font-semibold transition inline-flex items-center gap-1"
                        >
                          <CreditCard className="w-3 h-3" />
                          <span>Settle Bill</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => setReceiptInvoice(inv)}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-medium transition inline-flex items-center gap-1"
                        >
                          <Printer className="w-3 h-3" />
                          <span>Receipt</span>
                        </button>
                      )}
                      <button
                        onClick={() => setSummaryPatientModalId(inv.patientId)}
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

      {/* Settle Payment Modal */}
      {payingInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-emerald-600" />
                  Settle Hospital Bill
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Invoice {payingInvoice.invoiceNumber} for {payingInvoice.patientName}
                </p>
              </div>
              <button
                onClick={() => setPayingInvoice(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal Charges:</span>
                <span className="font-mono">GH₵ {payingInvoice.subtotal}</span>
              </div>
              {payingInvoice.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Exemption / Discount:</span>
                  <span className="font-mono">-GH₵ {payingInvoice.discount}</span>
                </div>
              )}
              <div className="border-t border-slate-200 pt-1.5 flex justify-between font-bold text-slate-900 text-sm">
                <span>Total Amount Due:</span>
                <span className="font-mono text-emerald-800">GH₵ {payingInvoice.grandTotal}</span>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <label className="block font-semibold text-slate-700">Select Settlement Method</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'Cash', label: 'Cash Currency' },
                  { id: 'Mobile Money', label: 'Mobile Money (MoMo)' },
                  { id: 'Insurance / NHIS', label: 'NHIS Insurance' },
                  { id: 'Exempt', label: 'Fee Waiver / Exempt' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id as any)}
                    className={`p-2.5 rounded-lg border text-left font-medium transition ${
                      paymentMethod === m.id
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-900 font-bold'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3">
              <button
                onClick={() => setPayingInvoice(null)}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-slate-600 font-semibold hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSettlePayment}
                className="px-4 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold shadow-xs transition flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Confirm Payment & Print Receipt</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create New Invoice Modal */}
      {showNewBillModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-emerald-600" />
                  Generate Patient Invoice
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Add billable consultation, laboratory, or pharmacy items</p>
              </div>
              <button
                onClick={() => setShowNewBillModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateInvoiceSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Select Patient</label>
                <select
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg outline-none bg-white focus:border-emerald-600"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.givenName} {p.familyName} ({p.id})
                    </option>
                  ))}
                </select>
              </div>

              {/* Line items builder */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-700">Itemized Charges</span>
                  <button
                    type="button"
                    onClick={handleAddLineItem}
                    className="text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add Item
                  </button>
                </div>

                <div className="space-y-2">
                  {lineItems.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg border border-slate-200">
                      <input
                        type="text"
                        required
                        value={item.description}
                        onChange={(e) => {
                          const updated = [...lineItems];
                          updated[idx].description = e.target.value;
                          setLineItems(updated);
                        }}
                        placeholder="Description..."
                        className="flex-1 p-1.5 border border-slate-300 rounded bg-white outline-none"
                      />
                      <select
                        value={item.category}
                        onChange={(e) => {
                          const updated = [...lineItems];
                          updated[idx].category = e.target.value as any;
                          setLineItems(updated);
                        }}
                        className="p-1.5 border border-slate-300 rounded bg-white outline-none text-xs"
                      >
                        <option value="Consultation">Consultation</option>
                        <option value="Laboratory">Laboratory</option>
                        <option value="Pharmacy">Pharmacy</option>
                        <option value="Bed Charges">Bed Charges</option>
                        <option value="Radiology">Radiology</option>
                      </select>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => {
                          const updated = [...lineItems];
                          updated[idx].quantity = parseInt(e.target.value) || 1;
                          setLineItems(updated);
                        }}
                        className="w-14 p-1.5 border border-slate-300 rounded bg-white outline-none text-center"
                      />
                      <span className="text-slate-400">×</span>
                      <input
                        type="number"
                        min="0"
                        value={item.unitPrice}
                        onChange={(e) => {
                          const updated = [...lineItems];
                          updated[idx].unitPrice = parseFloat(e.target.value) || 0;
                          setLineItems(updated);
                        }}
                        className="w-20 p-1.5 border border-slate-300 rounded bg-white outline-none font-mono"
                      />
                      {lineItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveLineItem(idx)}
                          className="text-rose-500 hover:text-rose-700 p-1"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Total Calculation */}
              <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200 flex justify-between items-center text-xs">
                <span className="font-bold text-emerald-900">Total Invoice Amount:</span>
                <span className="font-mono font-bold text-base text-emerald-900">
                  GH₵ {lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)}
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewBillModal(false)}
                  className="px-3 py-1.5 border border-slate-300 rounded-lg text-slate-600 font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold shadow-xs transition"
                >
                  Generate Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official Receipt Printable Preview Modal */}
      {receiptInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-teal-50 text-[#005f6b] flex items-center justify-center font-bold">
                  <Receipt className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">St. Luke's District Hospital</h4>
                  <p className="text-[10px] text-slate-400">Bahmni EMR / Hospital Official Receipt</p>
                </div>
              </div>
              <button
                onClick={() => setReceiptInvoice(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2 text-slate-600">
                <div>
                  <span className="text-[10px] text-slate-400 block">Receipt / Invoice:</span>
                  <span className="font-mono font-bold text-slate-900">{receiptInvoice.invoiceNumber}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Date & Time:</span>
                  <span className="text-slate-800">{receiptInvoice.date}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Patient Name:</span>
                  <span className="font-bold text-slate-900">{receiptInvoice.patientName}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Patient ID:</span>
                  <span className="font-mono font-bold text-slate-900">{receiptInvoice.patientId}</span>
                </div>
              </div>

              <div className="border-t border-b border-slate-200 py-2 space-y-1">
                {receiptInvoice.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-slate-700 text-[11px]">
                    <span>
                      {item.description} (x{item.quantity})
                    </span>
                    <span className="font-mono">GH₵ {item.total}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-1 text-slate-700">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-mono">GH₵ {receiptInvoice.subtotal}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-900 text-sm pt-1">
                  <span>Amount Paid:</span>
                  <span className="font-mono text-emerald-800">GH₵ {receiptInvoice.amountPaid}</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Payment Method:</span>
                  <span className="font-semibold text-slate-800">{receiptInvoice.paymentMethod || 'Cash'}</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Authorized Cashier:</span>
                  <span>{currentUser.name}</span>
                </div>
              </div>

              <div className="p-2.5 bg-emerald-50 rounded-lg text-center text-emerald-800 font-bold text-xs">
                ✓ PAYMENT CONFIRMED & REVENUE CREDITED
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setReceiptInvoice(null)}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                onClick={() => {
                  window.print();
                }}
                className="px-4 py-1.5 bg-[#005f6b] hover:bg-[#004e58] text-white rounded-lg text-xs font-bold shadow-xs transition flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Official Receipt</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
