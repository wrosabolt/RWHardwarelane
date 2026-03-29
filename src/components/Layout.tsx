import { ReactNode } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './Button';
import { Package, LogOut, User, Building2, Store } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
  currentPage?: 'supplier' | 'reseller';
  onNavigate?: (page: 'supplier' | 'reseller') => void;
  showCompanyName?: boolean;
  companyName?: string;
}

export function Layout({ children, currentPage, onNavigate, showCompanyName, companyName }: LayoutProps) {
  const { profile, signOut } = useAuth();

  console.log('Layout profile:', profile);

  const isSuperAdmin = profile?.company.company_type === 'super_admin';

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E9F1FA] to-white">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Package className="h-8 w-8 text-[#00ABE4] mr-3" />
              <div>
                <h1 className="text-xl font-heading font-bold text-gray-900">R&W Hardwarelane</h1>
                <p className="text-xs text-gray-600">Hardware Cataloging System</p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              {!showCompanyName && isSuperAdmin && currentPage && onNavigate && (
                <div className="flex gap-2">
                  <Button
                    variant={currentPage === 'supplier' ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => onNavigate('supplier')}
                  >
                    <Building2 className="h-4 w-4 mr-2" />
                    Supplier Interface
                  </Button>
                  <Button
                    variant={currentPage === 'reseller' ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => onNavigate('reseller')}
                  >
                    <Store className="h-4 w-4 mr-2" />
                    Reseller Interface
                  </Button>
                </div>
              )}
              {profile && (
                <div className="flex items-center gap-3">
                  <User className="h-5 w-5 text-gray-600 flex-shrink-0" />
                  <div className="flex flex-col min-w-0">
                    <span className="font-semibold text-gray-900 whitespace-nowrap">{profile.full_name}</span>
                    {profile.company.company_type === 'super_admin' && (
                      <span className="text-xs text-[#00ABE4] font-bold whitespace-nowrap">Boss Man Mode</span>
                    )}
                    {profile.is_company_admin && profile.company.company_type !== 'super_admin' && (
                      <span className="text-xs text-gray-600 whitespace-nowrap">Admin</span>
                    )}
                  </div>
                </div>
              )}
              <Button
                variant="secondary"
                size="sm"
                onClick={() => signOut()}
                className="flex-shrink-0"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
