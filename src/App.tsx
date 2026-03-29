import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoadingSpinner } from './components/LoadingSpinner';
import { LandingPage } from './components/LandingPage';
import { LoginPage } from './components/LoginPage';
import { RoleSelectionPage } from './components/RoleSelectionPage';
import { SupplierDashboard } from './components/SupplierDashboard';
import { SupplierCompanyDashboard } from './components/SupplierCompanyDashboard';
import { ResellerDashboard } from './components/ResellerDashboard';

function AppContent() {
  const { user, profile, loading } = useAuth();
  const [guestSelectedRole, setGuestSelectedRole] = useState<'supplier' | 'reseller' | null>(null);
  const [selectedRole, setSelectedRole] = useState<'supplier' | 'reseller' | null>(null);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user || !profile) {
    if (!guestSelectedRole) {
      return <LandingPage onRoleSelect={setGuestSelectedRole} />;
    }
    return <LoginPage />;
  }

  const handleNavigate = (page: 'supplier' | 'reseller') => {
    setSelectedRole(page);
  };

  if (profile.company.company_type === 'super_admin') {
    if (!selectedRole) {
      return <RoleSelectionPage onSelectRole={setSelectedRole} />;
    }
    if (selectedRole === 'supplier') {
      return <SupplierDashboard onNavigate={handleNavigate} />;
    } else {
      return <ResellerDashboard onNavigate={handleNavigate} />;
    }
  }

  switch (profile.company.company_type) {
    case 'supplier':
      return <SupplierCompanyDashboard />;
    case 'reseller':
      return <ResellerDashboard />;
    default:
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-heading font-bold text-gray-900 mb-2">Unknown User Type</h2>
            <p className="text-gray-600">Please contact your administrator.</p>
          </div>
        </div>
      );
  }
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
