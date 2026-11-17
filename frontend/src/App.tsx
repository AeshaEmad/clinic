import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { MainLayout } from './components/layout/MainLayout';
import { LoginPage } from './pages/Login/LoginPage';
import { DashboardPage } from './pages/Dashboard/DashboardPage';
import { PatientsPage } from './pages/Patients/PatientsPage';
import { AddPatientPage } from './pages/AddPatient/AddPatientPage';
import { PatientProfilePage } from './pages/PatientProfile/PatientProfilePage';
import { AddVisitPage } from './pages/AddVisit/AddVisitPage';
import { VisitDetailsPage } from './pages/VisitDetails/VisitDetailsPage';
import { SettingsPage } from './pages/Settings/SettingsPage';

// Protected Route Wrapper for Doctor Access
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center">
        <div className="w-10 h-10 border-3 border-[#4D9AD1] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <MainLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="patients" element={<PatientsPage />} />
              <Route path="patients/new" element={<AddPatientPage />} />
              <Route path="patients/:id" element={<PatientProfilePage />} />
              <Route path="patients/:patientId/visits/new" element={<AddVisitPage />} />
              <Route path="visits" element={<DashboardPage />} />
              <Route path="visits/:id" element={<VisitDetailsPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
};

export default App;
