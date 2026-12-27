import React from 'react';
import { HospitalProvider, useHospital } from './context/HospitalContext';
import { TopNavbar } from './components/TopNavbar';
import { AppLauncher } from './components/AppLauncher';
import { RegistrationApp } from './components/RegistrationApp';
import { ClinicalApp } from './components/ClinicalApp';
import { LaboratoryApp } from './components/LaboratoryApp';
import { PharmacyApp } from './components/PharmacyApp';
import { InpatientApp } from './components/InpatientApp';
import { AppointmentsApp } from './components/AppointmentsApp';
import { BillingApp } from './components/BillingApp';
import { RadiologyApp } from './components/RadiologyApp';
import { ReportsApp } from './components/ReportsApp';
import { UploadsApp } from './components/UploadsApp';
import { CoderApp } from './components/CoderApp';
import { PatientSummaryModal } from './components/PatientSummaryModal';

const AppContent: React.FC = () => {
  const { activeApp } = useHospital();

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col text-slate-900 font-sans antialiased selection:bg-teal-700 selection:text-white">
      {/* Top Bahmni Navigation Bar */}
      <TopNavbar />

      {/* Main View Area */}
      <main className="flex-1 pb-12">
        {activeApp === 'launcher' && <AppLauncher />}
        {activeApp === 'registration' && <RegistrationApp />}
        {activeApp === 'clinical' && <ClinicalApp />}
        {activeApp === 'laboratory' && <LaboratoryApp />}
        {activeApp === 'pharmacy' && <PharmacyApp />}
        {activeApp === 'inpatient' && <InpatientApp />}
        {activeApp === 'appointments' && <AppointmentsApp />}
        {activeApp === 'billing' && <BillingApp />}
        {activeApp === 'radiology' && <RadiologyApp />}
        {activeApp === 'reports' && <ReportsApp />}
        {activeApp === 'uploads' && <UploadsApp />}
        {activeApp === 'coder' && <CoderApp />}
      </main>

      {/* Universal Patient 360 Chart Summary Modal */}
      <PatientSummaryModal />
    </div>
  );
};

export default function App() {
  return (
    <HospitalProvider>
      <AppContent />
    </HospitalProvider>
  );
}

