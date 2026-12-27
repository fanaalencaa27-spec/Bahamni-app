import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  Plus,
  CheckCircle2,
  XCircle,
  User,
  Search,
  Filter,
  ArrowRight,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import { STAFF_USERS } from '../data/mockData';
import { Appointment } from '../types';

export const AppointmentsApp: React.FC = () => {
  const {
    appointments,
    bookAppointment,
    updateAppointmentStatus,
    patients,
    setActivePatientId,
    setActiveApp,
    setSummaryPatientModalId,
    startVisit,
    currentLocation,
  } = useHospital();

  const [filterProvider, setFilterProvider] = useState<string>('All');
  const [filterDate, setFilterDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [showBookModal, setShowBookModal] = useState(false);

  // New Appointment Form
  const [formData, setFormData] = useState({
    patientId: patients[0]?.id || '',
    service: 'General OPD Review',
    provider: STAFF_USERS[0].name,
    appointmentDate: new Date().toISOString().split('T')[0],
    timeSlot: '09:30 AM',
    notes: '',
  });

  const doctors = STAFF_USERS.filter((s) => s.role === 'Physician');

  const filteredAppointments = appointments.filter((a) => {
    const matchesProvider = filterProvider === 'All' || a.provider === filterProvider;
    const matchesDate = !filterDate || a.appointmentDate === filterDate;
    return matchesProvider && matchesDate;
  });

  const handleBookAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    const pt = patients.find((p) => p.id === formData.patientId);
    if (!pt) return;

    bookAppointment({
      patientId: pt.id,
      patientName: `${pt.givenName} ${pt.familyName}`,
      service: formData.service,
      provider: formData.provider,
      appointmentDate: formData.appointmentDate,
      timeSlot: formData.timeSlot,
      notes: formData.notes,
    });

    setShowBookModal(false);
  };

  const handleCheckIn = (apt: Appointment) => {
    updateAppointmentStatus(apt.id, 'Checked In');
    startVisit(apt.patientId, 'OPD', currentLocation.name, `Scheduled: ${apt.service}`);
    setActivePatientId(apt.patientId);
  };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 leading-tight">
                Bahmni Appointments Scheduling
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-300">
                Clinic Calendar
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Provider time slots, specialized clinic rosters, and arrival check-in processing
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowBookModal(true)}
          className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-lg text-xs font-bold shadow-xs transition flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Book New Appointment</span>
        </button>
      </div>

      {/* Date & Provider Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center gap-3 text-xs">
        <div className="flex items-center gap-2">
          <label className="font-semibold text-slate-600">Select Date:</label>
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="p-1.5 border border-slate-300 rounded-lg outline-none focus:border-purple-600 bg-white"
          />
        </div>

        <div className="flex items-center gap-2 flex-1">
          <label className="font-semibold text-slate-600">Attending Physician:</label>
          <select
            value={filterProvider}
            onChange={(e) => setFilterProvider(e.target.value)}
            className="p-1.5 border border-slate-300 rounded-lg outline-none focus:border-purple-600 bg-white flex-1 max-w-xs"
          >
            <option value="All">All Providers</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name} ({d.department})
              </option>
            ))}
          </select>
        </div>

        <div className="text-slate-500 font-medium self-center sm:self-auto">
          Showing {filteredAppointments.length} appointment(s)
        </div>
      </div>

      {/* Appointments Timeline / Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <span className="font-semibold">Scheduled Appointments List</span>
          <span>Date: {filterDate}</span>
        </div>

        {filteredAppointments.length === 0 ? (
          <div className="py-16 text-center text-xs text-slate-400">
            No appointments scheduled for this date / physician selection.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Time Slot</th>
                  <th className="py-2.5 px-3">Patient</th>
                  <th className="py-2.5 px-3">Clinic / Service</th>
                  <th className="py-2.5 px-3">Physician</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Clinical Reason</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAppointments.map((apt) => (
                  <tr key={apt.id} className="hover:bg-purple-50/30 transition">
                    <td className="py-3 px-3 font-mono font-bold text-purple-900 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-purple-600" />
                      {apt.timeSlot}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{apt.patientName}</div>
                      <div className="font-mono text-[10px] text-teal-800 font-bold">{apt.patientId}</div>
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-800">{apt.service}</td>
                    <td className="py-3 px-3 text-slate-600">{apt.provider}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          apt.status === 'Checked In'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : apt.status === 'Completed'
                            ? 'bg-slate-100 text-slate-700'
                            : apt.status === 'Cancelled'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-purple-100 text-purple-800 border border-purple-300'
                        }`}
                      >
                        {apt.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-500 max-w-xs truncate">{apt.notes || '-'}</td>
                    <td className="py-3 px-3 text-right space-x-1.5 whitespace-nowrap">
                      {apt.status === 'Scheduled' && (
                        <button
                          onClick={() => handleCheckIn(apt)}
                          className="px-2.5 py-1 bg-purple-700 hover:bg-purple-800 text-white rounded text-xs font-semibold transition inline-flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Check In</span>
                        </button>
                      )}
                      {apt.status === 'Checked In' && (
                        <button
                          onClick={() => {
                            setActivePatientId(apt.patientId);
                            setActiveApp('clinical');
                          }}
                          className="px-2.5 py-1 bg-[#005f6b] hover:bg-[#004e58] text-white rounded text-xs font-semibold transition"
                        >
                          Consult
                        </button>
                      )}
                      <button
                        onClick={() => setSummaryPatientModalId(apt.patientId)}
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

      {/* Book Appointment Modal */}
      {showBookModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5 text-purple-700" />
                  Schedule Patient Appointment
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Select patient, service, and calendar time slot</p>
              </div>
              <button
                onClick={() => setShowBookModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleBookAppointment} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Patient</label>
                <select
                  value={formData.patientId}
                  onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg outline-none bg-white focus:border-purple-600"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.givenName} {p.familyName} ({p.id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Service / Clinic</label>
                <select
                  value={formData.service}
                  onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg outline-none bg-white focus:border-purple-600"
                >
                  <option value="General OPD Review">General OPD Review</option>
                  <option value="Diabetic & Hypertension Clinic">Diabetic & Hypertension Clinic</option>
                  <option value="Antenatal Care (ANC)">Antenatal Care (ANC)</option>
                  <option value="Pediatric Well-Baby Review">Pediatric Well-Baby Review</option>
                  <option value="Post-Operative Orthopedic Follow-up">Post-Operative Orthopedic Follow-up</option>
                  <option value="Chest & TB Follow-up">Chest & TB Follow-up</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Attending Physician</label>
                <select
                  value={formData.provider}
                  onChange={(e) => setFormData({ ...formData, provider: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg outline-none bg-white focus:border-purple-600"
                >
                  {doctors.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name} ({d.department})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Appointment Date</label>
                  <input
                    type="date"
                    required
                    value={formData.appointmentDate}
                    onChange={(e) => setFormData({ ...formData, appointmentDate: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:border-purple-600"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Time Slot</label>
                  <select
                    value={formData.timeSlot}
                    onChange={(e) => setFormData({ ...formData, timeSlot: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg outline-none bg-white focus:border-purple-600"
                  >
                    <option value="08:30 AM">08:30 AM</option>
                    <option value="09:00 AM">09:00 AM</option>
                    <option value="09:30 AM">09:30 AM</option>
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="10:30 AM">10:30 AM</option>
                    <option value="11:00 AM">11:00 AM</option>
                    <option value="11:30 AM">11:30 AM</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="02:30 PM">02:30 PM</option>
                    <option value="03:00 PM">03:00 PM</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Clinical Notes / Reason</label>
                <input
                  type="text"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="e.g. Follow-up lab results and dose titration"
                  className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:border-purple-600"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowBookModal(false)}
                  className="px-3 py-1.5 border border-slate-300 rounded-lg font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-purple-700 hover:bg-purple-800 text-white rounded-lg font-bold shadow-xs transition"
                >
                  Confirm Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
