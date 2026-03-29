import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Layout } from './Layout';
import { SupplierDashboard } from './SupplierDashboard';
import { ResellerDashboard } from './ResellerDashboard';
import { Button } from './Button';
import { Input } from './Input';
import { Modal } from './Modal';
import { Users, Building2, Plus, Trash2, Upload } from 'lucide-react';

interface Company {
  id: string;
  company_name: string;
  company_type: 'supplier' | 'reseller';
  created_at: string;
}

export function SuperAdminDashboard() {
  const [currentInterface, setCurrentInterface] = useState<'dashboard' | 'supplier' | 'reseller'>('dashboard');
  const [companies, setCompanies] = useState<Company[]>([]);
  const [showAddCompany, setShowAddCompany] = useState(false);
  const [showAddUser, setShowAddUser] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedCompanyForUser, setSelectedCompanyForUser] = useState<string>('');
  const [modal, setModal] = useState<{
    isOpen: boolean;
    type: 'success' | 'error' | 'info' | 'confirm';
    title?: string;
    message: string;
    onConfirm?: () => void;
    confirmText?: string;
    cancelText?: string;
  }>({ isOpen: false, type: 'info', message: '' });

  const [newCompany, setNewCompany] = useState({
    name: '',
    type: 'supplier' as 'supplier' | 'reseller',
    adminName: '',
    adminEmail: '',
  });

  const [newUser, setNewUser] = useState({
    companyId: '',
    fullName: '',
    email: '',
    isAdmin: false,
  });

  useEffect(() => {
    loadCompanies();
  }, []);

  const loadCompanies = async () => {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .neq('company_type', 'super_admin')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setCompanies(data as Company[]);
    }
  };

  const handleAddCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: company, error: companyError } = await supabase
        .from('companies')
        .insert({
          company_name: newCompany.name,
          company_type: newCompany.type,
        })
        .select()
        .single();

      if (companyError) throw companyError;

      const { data: { session } } = await supabase.auth.getSession();
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({
          email: newCompany.adminEmail,
          fullName: newCompany.adminName,
          companyId: company.id,
          isCompanyAdmin: true,
        }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Failed to create user');

      await loadCompanies();
      setShowAddCompany(false);
      setNewCompany({ name: '', type: 'supplier', adminName: '', adminEmail: '' });
      setModal({ isOpen: true, type: 'success', title: 'Success', message: 'Company and admin user created successfully! They will receive an email to set their password.' });
    } catch (error: any) {
      setModal({ isOpen: true, type: 'error', title: 'Error', message: 'Error creating company: ' + error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({
          email: newUser.email,
          fullName: newUser.fullName,
          companyId: newUser.companyId,
          isCompanyAdmin: newUser.isAdmin,
        }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Failed to create user');

      setShowAddUser(false);
      setNewUser({ companyId: '', fullName: '', email: '', isAdmin: false });
      setModal({ isOpen: true, type: 'success', title: 'Success', message: 'User created successfully! They will receive an email to set their password.' });
    } catch (error: any) {
      setModal({ isOpen: true, type: 'error', title: 'Error', message: 'Error creating user: ' + error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCompany = (companyId: string, companyName: string) => {
    setModal({
      isOpen: true,
      type: 'confirm',
      title: 'Delete Company',
      message: `Are you sure you want to delete ${companyName}? This will delete all associated users and data.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      onConfirm: async () => {
        try {
          const { error } = await supabase
            .from('companies')
            .delete()
            .eq('id', companyId);

          if (error) throw error;

          await loadCompanies();
          setModal({ isOpen: true, type: 'success', title: 'Success', message: 'Company deleted successfully' });
        } catch (error: any) {
          setModal({ isOpen: true, type: 'error', title: 'Error', message: 'Error deleting company: ' + error.message });
        }
      }
    });
  };

  const handleNavigation = (page: 'supplier' | 'reseller') => {
    setCurrentInterface(page);
  };

  if (currentInterface === 'supplier') {
    return <SupplierDashboard onNavigate={handleNavigation} />;
  }

  if (currentInterface === 'reseller') {
    return <ResellerDashboard onNavigate={handleNavigation} />;
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-heading font-bold text-gray-900">Super Admin Dashboard</h2>
          <p className="text-gray-600 mt-1">Manage companies and users across the system</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Companies</p>
                <p className="text-3xl font-bold text-gray-900">{companies.length}</p>
              </div>
              <Building2 className="h-12 w-12 text-[#00ABE4]" />
            </div>
          </div>

          <div
            className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setCurrentInterface('supplier')}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Supplier Companies</p>
                <p className="text-3xl font-bold text-gray-900">
                  {companies.filter(c => c.company_type === 'supplier').length}
                </p>
              </div>
              <Upload className="h-12 w-12 text-green-600" />
            </div>
            <Button
              className="w-full mt-4"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentInterface('supplier');
              }}
            >
              Manage Suppliers
            </Button>
          </div>

          <div
            className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setCurrentInterface('reseller')}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Reseller Companies</p>
                <p className="text-3xl font-bold text-gray-900">
                  {companies.filter(c => c.company_type === 'reseller').length}
                </p>
              </div>
              <Users className="h-12 w-12 text-green-600" />
            </div>
            <Button
              className="w-full mt-4"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentInterface('reseller');
              }}
            >
              Manage Resellers
            </Button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-heading font-bold text-gray-900">Companies</h3>
              <div className="flex space-x-3">
                <Button onClick={() => setShowAddUser(true)} variant="secondary">
                  <Plus className="h-4 w-4 mr-2" />
                  Add User
                </Button>
                <Button onClick={() => setShowAddCompany(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Company
                </Button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Company Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {companies.map((company) => (
                  <tr key={company.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {company.company_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        company.company_type === 'supplier'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-purple-100 text-purple-800'
                      }`}>
                        {company.company_type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {new Date(company.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDeleteCompany(company.id, company.company_name)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {showAddCompany && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h3 className="text-xl font-heading font-bold text-gray-900 mb-4">Add New Company</h3>
              <form onSubmit={handleAddCompany} className="space-y-4">
                <Input
                  label="Company Name"
                  value={newCompany.name}
                  onChange={(e) => setNewCompany({ ...newCompany, name: e.target.value })}
                  required
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Company Type
                  </label>
                  <select
                    value={newCompany.type}
                    onChange={(e) => setNewCompany({ ...newCompany, type: e.target.value as 'supplier' | 'reseller' })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="supplier">Supplier</option>
                    <option value="reseller">Reseller</option>
                  </select>
                </div>
                <Input
                  label="Admin Full Name"
                  value={newCompany.adminName}
                  onChange={(e) => setNewCompany({ ...newCompany, adminName: e.target.value })}
                  required
                />
                <Input
                  label="Admin Email"
                  type="email"
                  value={newCompany.adminEmail}
                  onChange={(e) => setNewCompany({ ...newCompany, adminEmail: e.target.value })}
                  required
                />
                <div className="flex space-x-3 pt-4">
                  <Button type="submit" disabled={loading} className="flex-1">
                    {loading ? 'Creating...' : 'Create Company'}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setShowAddCompany(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showAddUser && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h3 className="text-xl font-heading font-bold text-gray-900 mb-4">Add New User</h3>
              <form onSubmit={handleAddUser} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Company
                  </label>
                  <select
                    value={newUser.companyId}
                    onChange={(e) => setNewUser({ ...newUser, companyId: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select a company</option>
                    {companies.map((company) => (
                      <option key={company.id} value={company.id}>
                        {company.company_name} ({company.company_type})
                      </option>
                    ))}
                  </select>
                </div>
                <Input
                  label="Full Name"
                  value={newUser.fullName}
                  onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })}
                  required
                />
                <Input
                  label="Email"
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  required
                />
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isAdmin"
                    checked={newUser.isAdmin}
                    onChange={(e) => setNewUser({ ...newUser, isAdmin: e.target.checked })}
                    className="h-4 w-4 text-[#00ABE4] focus:ring-[#00ABE4] border-gray-300 rounded"
                  />
                  <label htmlFor="isAdmin" className="ml-2 block text-sm text-gray-900">
                    Company Admin
                  </label>
                </div>
                <div className="flex space-x-3 pt-4">
                  <Button type="submit" disabled={loading} className="flex-1">
                    {loading ? 'Creating...' : 'Create User'}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setShowAddUser(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      <Modal
        isOpen={modal.isOpen}
        onClose={() => setModal({ ...modal, isOpen: false })}
        title={modal.title}
        message={modal.message}
        type={modal.type}
        onConfirm={modal.onConfirm}
        confirmText={modal.confirmText}
        cancelText={modal.cancelText}
      />
    </Layout>
  );
}
