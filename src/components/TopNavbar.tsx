import React, { useState, useRef, useEffect } from 'react';
import {
  LayoutGrid,
  Search,
  MapPin,
  User,
  ChevronDown,
  Bell,
  Stethoscope,
  Activity,
  PlusCircle,
  FlaskConical,
  Pill,
  BedDouble,
  Calendar,
  CreditCard,
  Scan,
  BarChart3,
  Upload,
  FileCode,
  X,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import { FACILITY_LOCATIONS, STAFF_USERS } from '../data/mockData';
import { AppId } from '../types';

export const TopNavbar: React.FC = () => {
  const {
    activeApp,
    setActiveApp,
    currentLocation,
    setCurrentLocation,
    currentUser,
    setCurrentUser,
    patients,
    setActivePatientId,
    setSummaryPatientModalId,
    quickStats,
  } = useHospital();

  const [isAppsMenuOpen, setIsAppsMenuOpen] = useState(false);
  const [isLocationMenuOpen, setIsLocationMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchVal, setSearchVal] = useState('');

  const searchRef = useRef<HTMLDivElement>(null);
  const appsMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchFocused(false);
      }
      if (appsMenuRef.current && !appsMenuRef.current.contains(event.target as Node)) {
        setIsAppsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredPatients = searchVal.trim()
    ? patients.filter(
        (p) =>
          p.id.toLowerCase().includes(searchVal.toLowerCase()) ||
          `${p.givenName} ${p.familyName}`.toLowerCase().includes(searchVal.toLowerCase()) ||
          p.phone.includes(searchVal) ||
          p.village.toLowerCase().includes(searchVal.toLowerCase())
      )
    : [];

  const appNavItems: { id: AppId; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'registration', label: 'Registration', icon: PlusCircle },
    { id: 'clinical', label: 'Clinical Consultation', icon: Stethoscope, badge: quickStats.opdQueueCount },
    { id: 'laboratory', label: 'OpenELIS Laboratory', icon: FlaskConical, badge: quickStats.pendingLabCount },
    { id: 'pharmacy', label: 'Dispensary & Pharmacy', icon: Pill, badge: quickStats.pendingPharmCount },
    { id: 'inpatient', label: 'Inpatient Beds (IPD)', icon: BedDouble },
    { id: 'appointments', label: 'Appointments', icon: Calendar, badge: quickStats.todayAppointmentsCount },
    { id: 'billing', label: 'Billing & Cashier', icon: CreditCard, badge: quickStats.pendingBillsCount },
    { id: 'radiology', label: 'Radiology / PACS', icon: Scan },
    { id: 'reports', label: 'Surveillance & Reports', icon: BarChart3 },
    { id: 'uploads', label: 'Patient Documents', icon: Upload, badge: quickStats.uploadedDocsCount },
    { id: 'coder', label: 'Clinical Coder', icon: FileCode, badge: quickStats.pendingCodingCount },
  ];

  const getAppName = (app: AppId) => {
    switch (app) {
      case 'launcher':
        return 'Home';
      case 'registration':
        return 'Registration Desk';
      case 'clinical':
        return 'Clinical Service';
      case 'laboratory':
        return 'Laboratory';
      case 'pharmacy':
        return 'Pharmacy';
      case 'inpatient':
        return 'Inpatient Wards';
      case 'appointments':
        return 'Appointments';
      case 'billing':
        return 'Billing & Cashier';
      case 'radiology':
        return 'Radiology';
      case 'reports':
        return 'Surveillance & Reports';
      case 'uploads':
        return 'Patient Documents & Uploads';
      case 'coder':
        return 'Clinical Coder & Classification';
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#005f6b] text-white shadow-md select-none">
      <div className="flex items-center justify-between px-3 md:px-5 py-2.5">
        {/* Left: Brand + App Launcher Trigger */}
        <div className="flex items-center gap-2 md:gap-4">
          <button
            id="btn-bahmni-home"
            onClick={() => setActiveApp('launcher')}
            className="flex items-center gap-2 hover:bg-[#004e58] px-2.5 py-1.5 rounded transition font-semibold"
            title="Bahmni Apps Launcher"
          >
            <div className="w-8 h-8 rounded bg-teal-400/20 border border-teal-300/40 flex items-center justify-center text-teal-200">
              <Activity className="w-5 h-5" />
            </div>
            <div className="flex flex-col text-left">
              <div className="flex items-center gap-1.5 leading-none">
                <span className="text-base font-bold tracking-tight text-white">Bahmni</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-teal-500/30 text-teal-200 border border-teal-400/30">
                  EMR/HIS
                </span>
              </div>
              <span className="text-[11px] text-teal-100/70 font-normal">St. Luke's District Hospital</span>
            </div>
          </button>

          {/* Quick Apps Menu Dropdown */}
          <div className="relative" ref={appsMenuRef}>
            <button
              id="btn-app-switcher"
              onClick={() => setIsAppsMenuOpen(!isAppsMenuOpen)}
              className="flex items-center gap-1.5 bg-[#004e58] hover:bg-[#003d45] border border-teal-400/30 text-xs font-medium text-teal-50 px-2.5 py-1.5 rounded transition"
            >
              <LayoutGrid className="w-4 h-4 text-teal-200" />
              <span className="hidden sm:inline">Apps</span>
              <span className="text-teal-300/60 hidden sm:inline">|</span>
              <span className="font-semibold text-white truncate max-w-[120px] md:max-w-[160px]">
                {getAppName(activeApp)}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-teal-300" />
            </button>

            {isAppsMenuOpen && (
              <div className="absolute left-0 mt-1.5 w-72 bg-white rounded-lg shadow-xl border border-slate-200 text-slate-800 p-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                <div className="px-2 py-1.5 border-b border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Bahmni Modules
                  </span>
                  <button
                    onClick={() => {
                      setActiveApp('launcher');
                      setIsAppsMenuOpen(false);
                    }}
                    className="text-xs text-teal-600 hover:text-teal-800 font-medium"
                  >
                    View All Apps
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-1 py-1">
                  {appNavItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeApp === item.id;
                    return (
                      <button
                        key={item.id}
                        id={`nav-app-${item.id}`}
                        onClick={() => {
                          setActiveApp(item.id);
                          setIsAppsMenuOpen(false);
                        }}
                        className={`flex items-center justify-between px-2.5 py-2 rounded text-xs font-medium transition text-left ${
                          isActive
                            ? 'bg-teal-50 text-teal-900 font-semibold'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className={`w-4 h-4 ${isActive ? 'text-teal-700' : 'text-slate-500'}`} />
                          <span>{item.label}</span>
                        </div>
                        {item.badge !== undefined && item.badge > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center: Global Instant Patient Search */}
        <div className="relative flex-1 max-w-md mx-2 md:mx-4" ref={searchRef}>
          <div className="relative">
            <Search className="w-4 h-4 text-teal-200/80 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="global-patient-search-input"
              type="text"
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              placeholder="Search patient by ID (GAN...), Name, Phone..."
              className="w-full pl-9 pr-8 py-1.5 bg-[#004e58]/90 focus:bg-white text-xs md:text-sm text-white focus:text-slate-900 placeholder:text-teal-200/60 focus:placeholder:text-slate-400 rounded-md border border-teal-400/40 focus:border-teal-500 focus:outline-none shadow-inner transition"
            />
            {searchVal && (
              <button
                onClick={() => setSearchVal('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-teal-200 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Search Results Dropdown */}
          {searchFocused && searchVal.trim() && (
            <div className="absolute left-0 right-0 mt-1 bg-white rounded-lg shadow-2xl border border-slate-200 text-slate-800 p-2 z-50 max-h-80 overflow-y-auto">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-2 py-1">
                Patients Found ({filteredPatients.length})
              </div>
              {filteredPatients.length === 0 ? (
                <div className="py-4 text-center text-xs text-slate-500">
                  No matching patients found.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredPatients.map((p) => (
                    <div
                      key={p.id}
                      className="p-2 hover:bg-teal-50/60 rounded flex items-center justify-between cursor-pointer transition"
                      onClick={() => {
                        setActivePatientId(p.id);
                        setSummaryPatientModalId(p.id);
                        setSearchFocused(false);
                        setSearchVal('');
                      }}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-xs text-teal-900">
                            {p.givenName} {p.familyName}
                          </span>
                          <span className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 text-[10px] font-mono font-medium">
                            {p.id}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            {p.gender}, {p.age}y
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                          <span>{p.village}, {p.district}</span>
                          <span>•</span>
                          <span>{p.phone}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {p.activeVisit ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                            {p.activeVisit.type} Active
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400">No active visit</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Location selector, Current user & Notification */}
        <div className="flex items-center gap-2 md:gap-3">
          {/* Facility Location Selector */}
          <div className="relative">
            <button
              id="btn-location-selector"
              onClick={() => setIsLocationMenuOpen(!isLocationMenuOpen)}
              className="flex items-center gap-1.5 bg-[#004e58] hover:bg-[#003d45] border border-teal-400/30 text-xs px-2.5 py-1.5 rounded transition text-teal-50"
              title="Change Hospital Location"
            >
              <MapPin className="w-3.5 h-3.5 text-teal-300" />
              <span className="hidden lg:inline max-w-[140px] truncate">{currentLocation.name}</span>
              <ChevronDown className="w-3 h-3 text-teal-300" />
            </button>

            {isLocationMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-60 bg-white rounded-lg shadow-xl border border-slate-200 text-slate-800 p-1.5 z-50">
                <div className="px-2 py-1 border-b border-slate-100 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Select Clinic Location
                </div>
                {FACILITY_LOCATIONS.map((loc) => (
                  <button
                    key={loc.id}
                    onClick={() => {
                      setCurrentLocation(loc);
                      setIsLocationMenuOpen(false);
                    }}
                    className={`w-full text-left px-2 py-1.5 rounded text-xs flex items-center justify-between ${
                      loc.id === currentLocation.id ? 'bg-teal-50 text-teal-900 font-semibold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span>{loc.name}</span>
                    <span className="text-[10px] text-slate-400">{loc.department}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* User Role Selector */}
          <div className="relative">
            <button
              id="btn-user-role-selector"
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center gap-1.5 bg-[#004e58] hover:bg-[#003d45] border border-teal-400/30 text-xs px-2.5 py-1.5 rounded transition text-teal-50"
              title="Switch Current Logged-in Staff"
            >
              <User className="w-3.5 h-3.5 text-teal-300" />
              <span className="hidden xl:inline max-w-[130px] truncate">{currentUser.name}</span>
              <span className="text-[10px] bg-teal-400/30 px-1 py-0.5 rounded text-teal-100 font-medium">
                {currentUser.role}
              </span>
              <ChevronDown className="w-3 h-3 text-teal-300" />
            </button>

            {isUserMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-64 bg-white rounded-lg shadow-xl border border-slate-200 text-slate-800 p-1.5 z-50">
                <div className="px-2 py-1 border-b border-slate-100 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Switch Active User
                </div>
                {STAFF_USERS.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => {
                      setCurrentUser(u);
                      setIsUserMenuOpen(false);
                    }}
                    className={`w-full text-left px-2 py-1.5 rounded text-xs flex items-center justify-between ${
                      u.id === currentUser.id ? 'bg-teal-50 text-teal-900 font-semibold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-medium">{u.name}</div>
                      <div className="text-[10px] text-slate-500">{u.department}</div>
                    </div>
                    <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded font-mono text-slate-600">
                      {u.role}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
