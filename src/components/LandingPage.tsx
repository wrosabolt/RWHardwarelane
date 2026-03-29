import { Package, Store, Shield } from 'lucide-react';

interface LandingPageProps {
  onRoleSelect: (role: 'supplier' | 'reseller') => void;
}

export function LandingPage({ onRoleSelect }: LandingPageProps) {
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
            <button className="px-6 py-2.5 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors font-medium">
              Dashboard
            </button>
          </div>
        </div>
      </nav>

      <main className="flex items-center justify-center px-4 sm:px-6 lg:px-8 py-16">
        <div className="w-full max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 px-6 py-3 bg-[#E9F1FA] text-[#00ABE4] rounded-full mb-6">
            <Shield className="h-5 w-5" />
            <span className="font-medium">Professional B2B Hardware Catalogue Management</span>
          </div>

          <h2 className="text-5xl md:text-6xl font-heading font-bold mb-4 leading-tight">
            <span className="text-[#00ABE4]">Streamline Your</span>
            <br />
            <span className="text-gray-900">Hardware Catalog</span>
          </h2>

          <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed mb-8">
            Professional B2B platform for authorized suppliers and resellers with
            intelligent catalog management and pricing workflows.
          </p>

          <div className="max-w-2xl mx-auto space-y-4 mb-8">
            <button
              onClick={() => onRoleSelect('supplier')}
              className="w-full bg-white rounded-2xl shadow-md border border-gray-200 p-6 hover:shadow-lg hover:border-green-500 transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="bg-green-100 w-16 h-16 rounded-2xl flex items-center justify-center group-hover:bg-green-500 transition-colors">
                  <Package className="h-8 w-8 text-green-600 group-hover:text-white transition-colors" />
                </div>
                <div className="text-left flex-1">
                  <h3 className="text-2xl font-heading font-bold text-gray-900 mb-1">Supplier</h3>
                  <p className="text-gray-600">Catalog management hub</p>
                </div>
              </div>
            </button>

            <button
              onClick={() => onRoleSelect('reseller')}
              className="w-full bg-white rounded-2xl shadow-md border border-gray-200 p-6 hover:shadow-lg hover:border-purple-500 transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="bg-purple-100 w-16 h-16 rounded-2xl flex items-center justify-center group-hover:bg-purple-600 transition-colors">
                  <Store className="h-8 w-8 text-purple-600 group-hover:text-white transition-colors" />
                </div>
                <div className="text-left flex-1">
                  <h3 className="text-2xl font-heading font-bold text-gray-900 mb-1">Reseller</h3>
                  <p className="text-gray-600">Your sales platform</p>
                </div>
              </div>
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 inline-flex items-center gap-4 mx-auto">
            <div className="bg-green-100 w-14 h-14 rounded-2xl flex items-center justify-center">
              <Shield className="h-7 w-7 text-green-600" />
            </div>
            <div className="text-left">
              <h4 className="text-lg font-heading font-bold text-gray-900">Secure Access</h4>
              <p className="text-gray-600 text-sm">Role-based permissions</p>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-center text-gray-600">
            © 2025 R&W Hardwarelane. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
