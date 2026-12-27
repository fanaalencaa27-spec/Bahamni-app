import React, { useState } from 'react';
import {
  UserPlus,
  Search,
  Users,
  CheckCircle2,
  Calendar,
  Phone,
  MapPin,
  HeartPulse,
  Clock,
  ArrowRight,
  Sparkles,
  FileText,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import { Gender, Patient } from '../types';

export const RegistrationApp: React.FC = () => {
  const {
    patients,
    registerPatient,
    setActivePatientId,
    setActiveApp,
    setSummaryPatientModalId,
    startVisit,
    currentLocation,
  } = useHospital();

  const [activeTab, setActiveTab] = useState<'search' | 'create'>('search');
  const [searchFilter, setSearchFilter] = useState('');
  const [genderFilter, setGenderFilter] = useState<'All' | Gender>('All');

  // New Patient Form State
  const [formData, setFormData] = useState({
    givenName: '',
    familyName: '',
    gender: 'Female' as Gender,
    birthDate: '1995-06-15',
    age: 31,
    phone: '',
    village: '',
    district: 'Accra Metropolitan',
    bloodGroup: 'O+' as Patient['bloodGroup'],
    emergencyName: '',
    emergencyRelation: 'Spouse',
    emergencyPhone: '',
    nationalId: '',
    startVisitNow: true,
    visitType: 'OPD' as 'OPD' | 'Emergency' | 'IPD',
    chiefComplaint: '',
  });

  const [registrationSuccess, setRegistrationSuccess] = useState<Patient | null>(null);
  const [startVisitModalPatient, setStartVisitModalPatient] = useState<Patient | null>(null);
  const [modalVisitType, setModalVisitType] = useState<'OPD' | 'IPD' | 'Emergency'>('OPD');
  const [modalChiefComplaint, setModalChiefComplaint] = useState('');

  // Handle BirthDate or Age change
  const handleDateChange = (dob: string) => {
    const birth = new Date(dob);
    const now = new Date();
    let age = now.getFullYear() - birth.getFullYear();
    const m = now.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) {
      age--;
    }
    setFormData((prev) => ({ ...prev, birthDate: dob, age: Math.max(0, age) }));
  };

  const handleAgeChange = (ageNum: number) => {
    const now = new Date();
    const birthYear = now.getFullYear() - ageNum;
    const dob = `${birthYear}-01-01`;
    setFormData((prev) => ({ ...prev, age: ageNum, birthDate: dob }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.givenName.trim() || !formData.familyName.trim()) return;

    const newPt = registerPatient({
      ...formData,
    });

    setRegistrationSuccess(newPt);
    // Reset basic fields
    setFormData({
      givenName: '',
      familyName: '',
      gender: 'Female',
      birthDate: '1995-06-15',
      age: 31,
      phone: '',
      village: '',
      district: 'Accra Metropolitan',
      bloodGroup: 'O+',
      emergencyName: '',
      emergencyRelation: 'Spouse',
      emergencyPhone: '',
      nationalId: '',
      startVisitNow: true,
      visitType: 'OPD',
      chiefComplaint: '',
    });
  };

  const filteredPatients = patients.filter((p) => {
    const matchesQuery =
      !searchFilter.trim() ||
      p.id.toLowerCase().includes(searchFilter.toLowerCase()) ||
      `${p.givenName} ${p.familyName}`.toLowerCase().includes(searchFilter.toLowerCase()) ||
      p.phone.includes(searchFilter) ||
      p.village.toLowerCase().includes(searchFilter.toLowerCase());

    const matchesGender = genderFilter === 'All' || p.gender === genderFilter;

    return matchesQuery && matchesGender;
  });

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header with Tab Navigation */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-[#005f6b] flex items-center justify-center font-bold">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 leading-tight">
                Bahmni Patient Registration Desk
              </h1>
              <p className="text-xs text-slate-500">
                Enroll new patients, search hospital master index, and initiate clinical encounters
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 self-start sm:self-auto">
          <button
            id="tab-btn-search-patient"
            onClick={() => setActiveTab('search')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'search'
                ? 'bg-white text-[#005f6b] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search Patients ({patients.length})</span>
          </button>
          <button
            id="tab-btn-create-patient"
            onClick={() => {
              setActiveTab('create');
              setRegistrationSuccess(null);
            }}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'create'
                ? 'bg-white text-[#005f6b] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Register New Patient</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Search Patient Database */}
      {activeTab === 'search' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Search by ID (e.g. GAN20340), Given Name, Family Name, Phone, Village..."
                className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-[#005f6b]/20 focus:border-[#005f6b]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">Gender:</span>
              {(['All', 'Female', 'Male'] as const).map((g) => (
                <button
                  key={g}
                  onClick={() => setGenderFilter(g)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                    genderFilter === g
                      ? 'bg-[#005f6b] text-white border-[#005f6b]'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Patient Results Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
              <span className="font-semibold">Patient Master Index ({filteredPatients.length} records)</span>
              <span>Sorted by latest registration</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Patient Identifier</th>
                    <th className="py-2.5 px-3">Full Name</th>
                    <th className="py-2.5 px-3">Gender / Age</th>
                    <th className="py-2.5 px-3">Location / Phone</th>
                    <th className="py-2.5 px-3">Blood Group</th>
                    <th className="py-2.5 px-3">Active Visit</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPatients.map((p) => (
                    <tr key={p.id} className="hover:bg-teal-50/40 transition">
                      <td className="py-3 px-3 font-mono font-bold text-teal-800">
                        {p.id}
                        {p.nationalId && (
                          <div className="text-[10px] text-slate-400 font-normal">{p.nationalId}</div>
                        )}
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-900">
                        {p.givenName} {p.familyName}
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        {p.gender} • {p.age} yrs
                        <div className="text-[10px] text-slate-400">{p.birthDate}</div>
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        <div>{p.village}, {p.district}</div>
                        <div className="text-[10px] text-slate-400">{p.phone || 'No phone'}</div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded bg-slate-100 font-mono font-bold text-slate-700 text-[11px]">
                          {p.bloodGroup}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        {p.activeVisit ? (
                          <div className="space-y-0.5">
                            <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                              {p.activeVisit.type} • {p.activeVisit.department}
                            </span>
                            <div className="text-[10px] text-slate-500 truncate max-w-[140px]">
                              {p.activeVisit.chiefComplaint}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">None active</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right space-x-1.5 whitespace-nowrap">
                        {p.activeVisit ? (
                          <button
                            onClick={() => {
                              setActivePatientId(p.id);
                              setActiveApp('clinical');
                            }}
                            className="px-2.5 py-1 bg-[#005f6b] hover:bg-[#004e58] text-white rounded text-xs font-semibold transition"
                          >
                            Go to Clinical
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              setStartVisitModalPatient(p);
                              setModalChiefComplaint('');
                            }}
                            className="px-2.5 py-1 bg-teal-50 hover:bg-teal-100 text-[#005f6b] border border-teal-300 rounded text-xs font-semibold transition"
                          >
                            Start Visit
                          </button>
                        )}
                        <button
                          onClick={() => setSummaryPatientModalId(p.id)}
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
          </div>
        </div>
      )}

      {/* Tab 2: Create Patient Form */}
      {activeTab === 'create' && (
        <div className="space-y-6">
          {registrationSuccess && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start justify-between">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-emerald-900">
                    Patient Successfully Registered!
                  </h4>
                  <p className="text-xs text-emerald-800 mt-0.5">
                    Assigned Bahmni Identifier:{' '}
                    <span className="font-mono font-bold">{registrationSuccess.id}</span> —{' '}
                    {registrationSuccess.givenName} {registrationSuccess.familyName} ({registrationSuccess.gender}, {registrationSuccess.age} yrs)
                  </p>
                  {registrationSuccess.activeVisit && (
                    <p className="text-xs text-emerald-700 mt-1">
                      Active {registrationSuccess.activeVisit.type} visit opened in {registrationSuccess.activeVisit.department}.
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setActivePatientId(registrationSuccess.id);
                    setActiveApp('clinical');
                  }}
                  className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-xs font-semibold transition flex items-center gap-1.5"
                >
                  <span>Open Consultation</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setRegistrationSuccess(null)}
                  className="text-xs text-emerald-700 hover:text-emerald-900 underline"
                >
                  Register Another
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
            {/* Section 1: Demographics */}
            <div>
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2 flex items-center gap-2">
                <Users className="w-4 h-4 text-[#005f6b]" />
                Primary Demographics
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Given / First Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="input-reg-given-name"
                    type="text"
                    required
                    value={formData.givenName}
                    onChange={(e) => setFormData({ ...formData, givenName: e.target.value })}
                    placeholder="e.g. Beatrice"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#005f6b]/20 focus:border-[#005f6b] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Family / Last Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="input-reg-family-name"
                    type="text"
                    required
                    value={formData.familyName}
                    onChange={(e) => setFormData({ ...formData, familyName: e.target.value })}
                    placeholder="e.g. Darko"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#005f6b]/20 focus:border-[#005f6b] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Gender <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="select-reg-gender"
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value as Gender })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#005f6b]/20 focus:border-[#005f6b] outline-none bg-white"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={formData.birthDate}
                    onChange={(e) => handleDateChange(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#005f6b]/20 focus:border-[#005f6b] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Age (Years)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="125"
                    value={formData.age}
                    onChange={(e) => handleAgeChange(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#005f6b]/20 focus:border-[#005f6b] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Blood Group
                  </label>
                  <select
                    value={formData.bloodGroup}
                    onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#005f6b]/20 focus:border-[#005f6b] outline-none bg-white"
                  >
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="Unknown">Unknown</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    National ID / NHIS Card #
                  </label>
                  <input
                    type="text"
                    value={formData.nationalId}
                    onChange={(e) => setFormData({ ...formData, nationalId: e.target.value })}
                    placeholder="e.g. GH-542109-A"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#005f6b]/20 focus:border-[#005f6b] outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Contact & Address */}
            <div>
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#005f6b]" />
                Contact Information & Address
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+233 24 123 4567"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#005f6b]/20 focus:border-[#005f6b] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Village / Neighborhood / Town
                  </label>
                  <input
                    type="text"
                    value={formData.village}
                    onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                    placeholder="e.g. Osu R.E."
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#005f6b]/20 focus:border-[#005f6b] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    District / Municipality
                  </label>
                  <input
                    type="text"
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#005f6b]/20 focus:border-[#005f6b] outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Emergency Contact */}
            <div>
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2 flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#005f6b]" />
                Next of Kin / Emergency Contact
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Contact Name
                  </label>
                  <input
                    type="text"
                    value={formData.emergencyName}
                    onChange={(e) => setFormData({ ...formData, emergencyName: e.target.value })}
                    placeholder="e.g. Emmanuel Darko"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#005f6b]/20 focus:border-[#005f6b] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Relationship
                  </label>
                  <select
                    value={formData.emergencyRelation}
                    onChange={(e) => setFormData({ ...formData, emergencyRelation: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#005f6b]/20 focus:border-[#005f6b] outline-none bg-white"
                  >
                    <option value="Spouse">Spouse</option>
                    <option value="Parent">Parent</option>
                    <option value="Sibling">Sibling</option>
                    <option value="Child">Child</option>
                    <option value="Guardian">Guardian</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Emergency Phone
                  </label>
                  <input
                    type="tel"
                    value={formData.emergencyPhone}
                    onChange={(e) => setFormData({ ...formData, emergencyPhone: e.target.value })}
                    placeholder="+233 24 999 8888"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#005f6b]/20 focus:border-[#005f6b] outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Section 4: Start Visit Immediately */}
            <div className="bg-teal-50/50 p-4 rounded-xl border border-teal-200/80 space-y-3">
              <div className="flex items-center gap-2">
                <input
                  id="chk-start-visit"
                  type="checkbox"
                  checked={formData.startVisitNow}
                  onChange={(e) => setFormData({ ...formData, startVisitNow: e.target.checked })}
                  className="rounded text-[#005f6b] focus:ring-[#005f6b] w-4 h-4 cursor-pointer"
                />
                <label htmlFor="chk-start-visit" className="text-xs font-bold text-slate-900 cursor-pointer">
                  Open active clinical visit immediately upon registration
                </label>
              </div>

              {formData.startVisitNow && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Visit Encounter Type
                    </label>
                    <select
                      value={formData.visitType}
                      onChange={(e) => setFormData({ ...formData, visitType: e.target.value as any })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#005f6b]/20 focus:border-[#005f6b] outline-none bg-white"
                    >
                      <option value="OPD">OPD (Outpatient Department)</option>
                      <option value="Emergency">Emergency / Triage</option>
                      <option value="IPD">Inpatient Direct Admission</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Chief Complaint / Reason for Visit
                    </label>
                    <input
                      type="text"
                      value={formData.chiefComplaint}
                      onChange={(e) => setFormData({ ...formData, chiefComplaint: e.target.value })}
                      placeholder="e.g. Headache, fever, fatigue for 3 days"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#005f6b]/20 focus:border-[#005f6b] outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Action Bar */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActiveTab('search')}
                className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button
                id="btn-submit-registration"
                type="submit"
                className="px-6 py-2 bg-[#005f6b] hover:bg-[#004e58] text-white rounded-lg text-xs font-bold shadow-xs transition flex items-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>Register Patient & Generate ID</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Start Visit Modal for existing patient */}
      {startVisitModalPatient && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Start New Hospital Visit
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Patient:{' '}
                  <span className="font-semibold text-slate-800">
                    {startVisitModalPatient.givenName} {startVisitModalPatient.familyName} ({startVisitModalPatient.id})
                  </span>
                </p>
              </div>
              <button
                onClick={() => setStartVisitModalPatient(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Encounter Type
                </label>
                <select
                  value={modalVisitType}
                  onChange={(e) => setModalVisitType(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#005f6b]/20 focus:border-[#005f6b] outline-none bg-white"
                >
                  <option value="OPD">OPD Consultation</option>
                  <option value="Emergency">Emergency / Trauma Triage</option>
                  <option value="IPD">Inpatient Ward Admission</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Chief Complaint / Symptoms
                </label>
                <textarea
                  rows={3}
                  value={modalChiefComplaint}
                  onChange={(e) => setModalChiefComplaint(e.target.value)}
                  placeholder="Describe reason for encounter..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-[#005f6b]/20 focus:border-[#005f6b] outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setStartVisitModalPatient(null)}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  startVisit(
                    startVisitModalPatient.id,
                    modalVisitType,
                    currentLocation.name,
                    modalChiefComplaint || 'Routine clinical visit'
                  );
                  setActivePatientId(startVisitModalPatient.id);
                  setStartVisitModalPatient(null);
                  setActiveApp('clinical');
                }}
                className="px-4 py-1.5 bg-[#005f6b] hover:bg-[#004e58] text-white rounded-lg text-xs font-bold shadow-xs transition"
              >
                Confirm & Open Clinical
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
