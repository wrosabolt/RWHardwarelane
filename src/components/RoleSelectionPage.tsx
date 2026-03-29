import { Package } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface RoleSelectionPageProps {
  onSelectRole: (role: 'supplier' | 'reseller') => void;
}

export function RoleSelectionPage({ onSelectRole }: RoleSelectionPageProps) {
  const { signOut } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E9F1FA] via-white to-blue-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center">
              <div className="bg-[#00ABE4] rounded-2xl p-3 mr-4">
                <Package className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-heading font-bold text-gray-900">
                  R&W Hardwarelane
                </h1>
                <p className="text-sm text-gray-600">Hardware Cataloging System</p>
              </div>
            </div>
            <button
              onClick={() => signOut()}
              className="px-6 py-2.5 bg-[#00ABE4] text-white rounded-lg hover:bg-[#0095CC] transition-colors font-medium"
            >
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-heading font-bold mb-4 text-gray-900">
            What Interface Do You Need Today
          </h2>
          <p className="text-gray-600 text-lg">
            Choose between managing supplier catalogs or browsing as a reseller
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-6 max-w-2xl mx-auto">
          <button
            onClick={() => onSelectRole('supplier')}
            className="flex-1 py-8 px-6 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-2xl hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-semibold text-xl"
          >
            Supplier Company
          </button>

          <button
            onClick={() => onSelectRole('reseller')}
            className="flex-1 py-8 px-6 bg-gradient-to-br from-[#00ABE4] to-[#0095CC] text-white rounded-2xl hover:from-[#0095CC] hover:to-[#007BA7] transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-semibold text-xl"
          >
            Reseller Company
          </button>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-center text-gray-600">
            © 2025 R&W Hardwarelane. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
