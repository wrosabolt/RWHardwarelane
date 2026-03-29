import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Layout } from './Layout';
import { Button } from './Button';
import { Input } from './Input';
import { Modal } from './Modal';
import { Package, ShoppingCart, TrendingUp, Plus, Trash2, Search, Building2, UserCog, Download, FileText, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';

interface SupplierProduct {
  id: string;
  product_code: string;
  description: string;
  category: string;
  cost_buy: number;
  price_retail: number;
  supplier_company: {
    company_name: string;
  };
  discount_percent?: number;
}

interface ResellerCatalogueItem {
  id: string;
  supplier_catalogue_id: string;
  reseller_markup_percent: number;
  reseller_sell_price: number;
  supplier_catalogue: SupplierProduct;
}

interface ResellerCompany {
  id: string;
  company_name: string;
  created_at: string;
}

interface CompanyUser {
  id: string;
  full_name: string;
  email: string;
  is_company_admin: boolean;
  password_set: boolean;
}

interface NewUser {
  full_name: string;
  email: string;
  is_admin: boolean;
}

interface ResellerDashboardProps {
  onNavigate?: (page: 'supplier' | 'reseller') => void;
}

export function ResellerDashboard({ onNavigate }: ResellerDashboardProps = {}) {
  const { profile } = useAuth();
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>(profile?.company_id || '');
  const [resellerCompanies, setResellerCompanies] = useState<ResellerCompany[]>([]);
  const [companyUsers, setCompanyUsers] = useState<CompanyUser[]>([]);
  const [availableProducts, setAvailableProducts] = useState<SupplierProduct[]>([]);
  const [myCatalogue, setMyCatalogue] = useState<ResellerCatalogueItem[]>([]);
  const [catalogueLastUpdated, setCatalogueLastUpdated] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<SupplierProduct | null>(null);
  const [markupPercent, setMarkupPercent] = useState(0);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showAddCompany, setShowAddCompany] = useState(false);
  const [newCompany, setNewCompany] = useState({
    company_name: '',
    users: [] as NewUser[],
  });
  const [modal, setModal] = useState<{
    isOpen: boolean;
    type: 'success' | 'error' | 'info' | 'confirm';
    title?: string;
    message: string;
    onConfirm?: () => void;
    confirmText?: string;
    cancelText?: string;
  }>({ isOpen: false, type: 'info', message: '' });

  const isSuperAdmin = profile?.company.company_type === 'super_admin';

  useEffect(() => {
    if (isSuperAdmin) {
      loadResellerCompanies();
    } else if (profile?.company_id) {
      setSelectedCompanyId(profile.company_id);
    }
  }, [profile, isSuperAdmin]);

  useEffect(() => {
    if (selectedCompanyId) {
      loadData();
    }
  }, [selectedCompanyId]);

  const loadResellerCompanies = async () => {
    const { data } = await supabase
      .from('companies')
      .select('*')
      .eq('company_type', 'reseller')
      .order('company_name');

    setResellerCompanies(data || []);

    if (data && data.length > 0 && !selectedCompanyId) {
      setSelectedCompanyId(data[0].id);
    }
  };

  const loadData = async () => {
    if (!selectedCompanyId) return;

    const { data: users } = await supabase
      .from('users')
      .select('id, full_name, email, is_company_admin, password_set')
      .eq('company_id', selectedCompanyId)
      .order('full_name');

    setCompanyUsers(users || []);

    const { data: authorizations } = await supabase
      .from('authorized_resellers')
      .select('supplier_company_id')
      .eq('reseller_company_id', selectedCompanyId);

    if (!authorizations || authorizations.length === 0) {
      return;
    }

    const supplierIds = authorizations.map(a => a.supplier_company_id);

    const { data: products } = await supabase
      .from('supplier_catalogues')
      .select(`
        *,
        supplier_company:companies!supplier_company_id(company_name)
      `)
      .in('supplier_company_id', supplierIds);

    const { data: discounts } = await supabase
      .from('discount_rules')
      .select('*')
      .eq('reseller_company_id', selectedCompanyId);

    const productsWithDiscounts = (products || []).map(product => {
      const discount = discounts?.find(
        d => d.supplier_company_id === product.supplier_company_id && d.category === product.category
      );
      return {
        ...product,
        discount_percent: discount?.discount_percent || 0,
      };
    });

    setAvailableProducts(productsWithDiscounts);

    const uniqueCategories = [...new Set(productsWithDiscounts.map(p => p.category).filter(Boolean))];
    setCategories(uniqueCategories as string[]);

    const { data: catalogue } = await supabase
      .from('reseller_catalogues')
      .select(`
        *,
        supplier_catalogue:supplier_catalogues(
          *,
          supplier_company:companies!supplier_company_id(company_name)
        )
      `)
      .eq('reseller_company_id', selectedCompanyId)
      .order('updated_at', { ascending: false });

    const authorizedCatalogue = (catalogue || []).filter(item => {
      const product = item.supplier_catalogue as any;
      return supplierIds.includes(product.supplier_company_id);
    });

    const catalogueWithDiscounts = authorizedCatalogue.map(item => {
      const product = item.supplier_catalogue as any;
      const discount = discounts?.find(
        d => d.supplier_company_id === product.supplier_company_id && d.category === product.category
      );
      return {
        ...item,
        discount_percent: discount?.discount_percent || 0,
      };
    });

    setMyCatalogue(catalogueWithDiscounts);

    if (catalogue && catalogue.length > 0) {
      setCatalogueLastUpdated(catalogue[0].updated_at);
    } else {
      setCatalogueLastUpdated(null);
    }
  };

  const calculateDiscountedPrice = (cost: number, discount: number) => {
    return cost * (1 - discount / 100);
  };

  const calculateResellerPrice = (cost: number, discount: number, markup: number) => {
    const discounted = calculateDiscountedPrice(cost, discount);
    return discounted * (1 + markup / 100);
  };

  const exportToCSV = (includeHeaders: boolean) => {
    if (myCatalogue.length === 0) return;

    const rows: string[] = [];

    if (includeHeaders) {
      const headers = [
        'Product Code', 'Main APN', 'Brand', 'Description', 'Category',
        'Alternate Code', 'Dept', 'FLC', 'Manufact Code', 'Supplier Alpha', 'Creditor Alpha',
        'Cost Average', 'Cost Latest', 'Cost Buy', 'Price Retail', 'Markup Retail',
        'Date Altered', 'Time Altered', 'Date Inserted', 'Time Inserted', 'Date Cost Altered',
        'Supersede To Code', 'Second Supplier', 'Sortby', 'Image Code', 'Buying Group Code',
        'Height', 'Width', 'Length', 'Weight', 'Box Height', 'Box Width', 'Box Length',
        'GST Code', 'Flag Status 2', 'Flag RRP Update', 'Flag Qty Pricing', 'Flag Bench Mark',
        'Flag Core Range', 'Flag Source', 'Flag Elect Upd', 'Flag Drum Muster', 'Flag Drum Deposit',
        'Reorder Level', 'Min Stk Level', 'Max Stk Level', 'Pack Size', 'Conv Factor',
        'Image Width', 'Image Height', 'UOM Sales', 'Purch Unit', 'Unit Of Measure', 'UOM Display',
        'Label Shelf Type', 'Label Shelf Qty', 'Label Product Type', 'Label Product Qty',
        'Supp Disc1', 'Supp Disc2', 'Supp Disc3', 'Supp Disc4', 'Supp Disc Amnt',
        'Cost BG Deal', 'Cost Store Deal', 'Sugg Retail', 'Web Price',
        'Decimals Prices', 'Decimals Costs', 'Decimals Qtys', 'EPC File', 'FOB Freight',
        'Stop Retail Rnd', 'Priced Shelf Lbl', 'Priced Item Lbl', 'Product Style',
        'Product Colour', 'Product Size Order', 'Reseller Sell Price'
      ];
      rows.push(headers.join(','));
    }

    myCatalogue.forEach(item => {
      const product = item.supplier_catalogue as any;
      const values = [
        product.product_code || '',
        product.main_apn || '',
        product.brand || '',
        `"${(product.description || '').replace(/"/g, '""')}"`,
        product.category || '',
        product.alternate_code || '',
        product.dept || '',
        product.flc || '',
        product.manufact_code || '',
        product.supplier_alpha || '',
        product.creditor_alpha || '',
        product.cost_average || '',
        product.cost_latest || '',
        product.cost_buy || '',
        product.price_retail || '',
        product.markup_retail || '',
        product.date_altered || '',
        product.time_altered || '',
        product.date_inserted || '',
        product.time_inserted || '',
        product.date_cost_altered || '',
        product.supersede_to_code || '',
        product.second_supplier || '',
        product.sortby || '',
        product.image_code || '',
        product.buying_group_code || '',
        product.height || '',
        product.width || '',
        product.length || '',
        product.weight || '',
        product.box_height || '',
        product.box_width || '',
        product.box_length || '',
        product.gst_code || '',
        product.flag_status_2 || '',
        product.flag_rrp_update || '',
        product.flag_qty_pricing || '',
        product.flag_bench_mark || '',
        product.flag_core_range || '',
        product.flag_source || '',
        product.flag_elect_upd || '',
        product.flag_drum_muster || '',
        product.flag_drum_deposit || '',
        product.reorder_level || '',
        product.min_stk_level || '',
        product.max_stk_level || '',
        product.pack_size || '',
        product.conv_factor || '',
        product.image_width || '',
        product.image_height || '',
        product.uom_sales || '',
        product.purch_unit || '',
        product.unit_of_measure || '',
        product.uom_display || '',
        product.label_shelf_type || '',
        product.label_shelf_qty || '',
        product.label_product_type || '',
        product.label_product_qty || '',
        product.supp_disc1 || '',
        product.supp_disc2 || '',
        product.supp_disc3 || '',
        product.supp_disc4 || '',
        product.supp_disc_amnt || '',
        product.cost_bg_deal || '',
        product.cost_store_deal || '',
        product.sugg_retail || '',
        product.web_price || '',
        product.decimals_prices || '',
        product.decimals_costs || '',
        product.decimals_qtys || '',
        product.epc_file || '',
        product.fob_freight || '',
        product.stop_retail_rnd || '',
        product.priced_shelf_lbl || '',
        product.priced_item_lbl || '',
        product.product_style || '',
        product.product_colour || '',
        product.product_size_order || '',
        (item.reseller_sell_price ? Number(item.reseller_sell_price).toFixed(2) : '')
      ];
      rows.push(values.join(','));
    });

    const selectedCompany = resellerCompanies.find(c => c.id === selectedCompanyId);
    const companyName = selectedCompany?.company_name.replace(/[^a-z0-9]/gi, '_') || 'catalogue';
    const dateStr = new Date().toISOString().split('T')[0];

    const csvContent = rows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${companyName}_${dateStr}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToPDF = () => {
    if (myCatalogue.length === 0) return;

    const selectedCompany = resellerCompanies.find(c => c.id === selectedCompanyId);
    const companyName = selectedCompany?.company_name || 'Reseller';

    const originalTitle = document.title;
    const originalContent = document.body.innerHTML;

    const tableRows = myCatalogue.map(item => {
      const product = item.supplier_catalogue as any;
      const productCode = (product.product_code || '-').replace(/[<>]/g, '');
      const description = ((product.description || '-').substring(0, 80) + ((product.description || '').length > 80 ? '...' : '')).replace(/[<>]/g, '');
      const brand = (product.brand || '-').replace(/[<>]/g, '');
      const category = (product.category || '-').replace(/[<>]/g, '');
      const supplierName = (product.supplier_company?.company_name || '-').replace(/[<>]/g, '');

      return `<tr>
        <td>${productCode}</td>
        <td>${description}</td>
        <td>${brand}</td>
        <td>${category}</td>
        <td>${supplierName}</td>
        <td>$${(product.cost_buy || 0).toFixed(2)}</td>
        <td>$${(product.price_retail || 0).toFixed(2)}</td>
        <td>$${(item.reseller_sell_price || 0).toFixed(2)}</td>
      </tr>`;
    }).join('');

    document.title = `${companyName} - Reseller Catalogue`;
    document.body.innerHTML = `
      <style id="print-styles">
        @page {
          size: A4 landscape;
          margin: 10mm;
        }
        @media print {
          body {
            margin: 0;
            padding: 0;
          }
        }
        @media screen {
          body {
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            background: #f3f4f6;
          }
          #print-container {
            max-width: 1200px;
            background: white;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
          }
        }
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        #print-container {
          font-family: Arial, sans-serif;
          padding: 15px;
          background: white;
        }
        h1 {
          color: #333;
          margin-bottom: 8px;
          font-size: 20px;
        }
        .header-info {
          margin-bottom: 15px;
          border-bottom: 2px solid #00ABE4;
          padding-bottom: 8px;
        }
        .header-info p {
          margin: 3px 0;
          color: #666;
          font-size: 11px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 9px;
        }
        thead {
          display: table-header-group;
        }
        tbody {
          display: table-row-group;
        }
        tr {
          page-break-inside: avoid;
        }
        th, td {
          border: 1px solid #ddd;
          padding: 4px 6px;
          text-align: left;
          word-wrap: break-word;
        }
        th {
          background-color: #f3f4f6;
          font-weight: bold;
          color: #374151;
        }
        tbody tr:nth-child(even) {
          background-color: #f9fafb;
        }
      </style>
      <div id="print-container">
        <div class="header-info">
          <h1>${companyName} - Reseller Catalogue</h1>
          <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
          <p><strong>Total Products:</strong> ${myCatalogue.length}</p>
        </div>
        <table>
          <thead>
            <tr>
              <th style="width: 10%;">Product Code</th>
              <th style="width: 25%;">Description</th>
              <th style="width: 12%;">Brand</th>
              <th style="width: 12%;">Category</th>
              <th style="width: 15%;">Supplier</th>
              <th style="width: 10%;">Cost Buy</th>
              <th style="width: 10%;">Supplier RRP</th>
              <th style="width: 10%;">Your Price</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
      </div>
    `;

    setTimeout(() => {
      window.print();

      setTimeout(() => {
        document.title = originalTitle;
        document.body.innerHTML = originalContent;
        window.location.reload();
      }, 100);
    }, 500);
  };

  const handleAddUser = () => {
    setNewCompany({
      ...newCompany,
      users: [
        ...newCompany.users,
        { full_name: '', email: '', is_admin: newCompany.users.length === 0 },
      ],
    });
  };

  const handleRemoveUser = (index: number) => {
    const updatedUsers = newCompany.users.filter((_, i) => i !== index);
    if (updatedUsers.length > 0 && !updatedUsers.some(u => u.is_admin)) {
      updatedUsers[0].is_admin = true;
    }
    setNewCompany({ ...newCompany, users: updatedUsers });
  };

  const handleUpdateUser = (index: number, field: keyof NewUser, value: string | boolean) => {
    const updatedUsers = [...newCompany.users];
    updatedUsers[index] = { ...updatedUsers[index], [field]: value };

    if (field === 'is_admin' && value === true) {
      updatedUsers.forEach((user, i) => {
        if (i !== index) {
          user.is_admin = false;
        }
      });
    }

    setNewCompany({ ...newCompany, users: updatedUsers });
  };

  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newCompany.company_name.trim()) {
      setModal({ isOpen: true, type: 'error', title: 'Error', message: 'Please enter a company name' });
      return;
    }

    if (newCompany.users.length === 0) {
      setModal({ isOpen: true, type: 'error', title: 'Error', message: 'Please add at least one user' });
      return;
    }

    if (!newCompany.users.some(u => u.is_admin)) {
      setModal({ isOpen: true, type: 'error', title: 'Error', message: 'Please designate one user as admin' });
      return;
    }

    try {
      const { data: existingCompany } = await supabase
        .from('companies')
        .select('company_name, company_type')
        .ilike('company_name', newCompany.company_name.trim())
        .maybeSingle();

      if (existingCompany) {
        setModal({
          isOpen: true,
          type: 'error',
          title: 'Company Already Exists',
          message: `A company named "${existingCompany.company_name}" already exists as a ${existingCompany.company_type}. Please choose a different name.`
        });
        return;
      }

      for (const user of newCompany.users) {
        const { data: existingUser } = await supabase
          .from('users')
          .select('email')
          .ilike('email', user.email.trim())
          .maybeSingle();

        if (existingUser) {
          setModal({
            isOpen: true,
            type: 'error',
            title: 'Email Already Exists',
            message: `The email "${existingUser.email}" is already registered in the system. Please use a different email address.`
          });
          return;
        }
      }

      const { data: company, error: companyError } = await supabase
        .from('companies')
        .insert({
          company_name: newCompany.company_name.trim(),
          company_type: 'reseller',
        })
        .select()
        .single();

      if (companyError) throw companyError;

      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('No session found');

      try {
        for (const user of newCompany.users) {
          const response = await fetch(
            `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-user`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session.access_token}`,
              },
              body: JSON.stringify({
                email: user.email,
                fullName: user.full_name,
                companyId: company.id,
                isCompanyAdmin: user.is_admin,
              }),
            }
          );

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to create user');
          }
        }
      } catch (userError: any) {
        await supabase
          .from('companies')
          .delete()
          .eq('id', company.id);

        throw new Error(`Failed to create users: ${userError.message}. Company creation rolled back.`);
      }

      setModal({ isOpen: true, type: 'success', title: 'Success', message: `Company "${company.company_name}" created successfully` });
      setShowAddCompany(false);
      setNewCompany({ company_name: '', users: [] });
      await loadResellerCompanies();
    } catch (error: any) {
      setModal({ isOpen: true, type: 'error', title: 'Error', message: 'Error creating company: ' + error.message });
    }
  };

  const handleDeleteCompany = (companyId: string, companyName: string) => {
    setModal({
      isOpen: true,
      type: 'confirm',
      title: 'Delete Company',
      message: `Are you sure you want to delete "${companyName}"? This will also delete all users and data associated with this company.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      onConfirm: async () => {
        try {
          const { error } = await supabase
            .from('companies')
            .delete()
            .eq('id', companyId);

          if (error) throw error;

          setModal({ isOpen: true, type: 'success', title: 'Success', message: `Company "${companyName}" deleted successfully` });
          await loadResellerCompanies();
        } catch (error: any) {
          setModal({ isOpen: true, type: 'error', title: 'Error', message: 'Error deleting company: ' + error.message });
        }
      }
    });
  };

  const handleAddToMyCatalogue = async () => {
    if (!selectedProduct || !selectedCompanyId) return;

    try {
      const discountedPrice = calculateDiscountedPrice(
        selectedProduct.cost_buy,
        selectedProduct.discount_percent || 0
      );
      const resellerPrice = calculateResellerPrice(
        selectedProduct.cost_buy,
        selectedProduct.discount_percent || 0,
        markupPercent
      );

      const { error } = await supabase
        .from('reseller_catalogues')
        .insert({
          reseller_company_id: selectedCompanyId,
          supplier_catalogue_id: selectedProduct.id,
          reseller_markup_percent: markupPercent,
          reseller_sell_price: resellerPrice,
        });

      if (error) throw error;

      await loadData();
      setShowAddProduct(false);
      setSelectedProduct(null);
      setMarkupPercent(0);
      setModal({ isOpen: true, type: 'success', title: 'Success', message: 'Product added to your catalogue' });
    } catch (error: any) {
      setModal({ isOpen: true, type: 'error', title: 'Error', message: 'Error: ' + error.message });
    }
  };

  const handleRemoveFromCatalogue = (id: string) => {
    setModal({
      isOpen: true,
      type: 'confirm',
      title: 'Remove Product',
      message: 'Remove this product from your catalogue?',
      confirmText: 'Remove',
      cancelText: 'Cancel',
      onConfirm: async () => {
        try {
          const { error } = await supabase
            .from('reseller_catalogues')
            .delete()
            .eq('id', id);

          if (error) throw error;

          await loadData();
          setModal({ isOpen: true, type: 'success', title: 'Success', message: 'Product removed from catalogue' });
        } catch (error: any) {
          setModal({ isOpen: true, type: 'error', title: 'Error', message: 'Error: ' + error.message });
        }
      }
    });
  };

  const handleUpdateMarkup = async (item: ResellerCatalogueItem, newMarkup: number) => {
    if (!selectedCompanyId) return;

    const product = item.supplier_catalogue as any;
    const discount = (item as any).discount_percent || 0;
    const newPrice = calculateResellerPrice(product.cost_buy, discount, newMarkup);

    if (isNaN(newMarkup) || isNaN(newPrice)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('reseller_catalogues')
        .update({
          reseller_markup_percent: newMarkup,
          reseller_sell_price: newPrice,
        })
        .eq('id', item.id);

      if (error) throw error;

      await loadData();
    } catch (error: any) {
      setModal({ isOpen: true, type: 'error', title: 'Error', message: 'Error: ' + error.message });
    }
  };

  const exportToExcel = () => {
    if (myCatalogue.length === 0) return;

    const selectedCompany = resellerCompanies.find(c => c.id === selectedCompanyId);
    const companyName = selectedCompany?.company_name || 'Reseller';
    const dateStr = new Date().toISOString().split('T')[0];

    const worksheetData: any[][] = [];

    const headers = [
      'Product Code', 'Main APN', 'Brand', 'Description', 'Category',
      'Alternate Code', 'Dept', 'FLC', 'Manufact Code', 'Supplier Alpha', 'Creditor Alpha',
      'Cost Average', 'Cost Latest', 'Cost Buy', 'Price Retail', 'Markup Retail',
      'Date Altered', 'Time Altered', 'Date Inserted', 'Time Inserted', 'Date Cost Altered',
      'Supersede To Code', 'Second Supplier', 'Sortby', 'Image Code', 'Buying Group Code',
      'Height', 'Width', 'Length', 'Weight', 'Box Height', 'Box Width', 'Box Length',
      'GST Code', 'Flag Status 2', 'Flag RRP Update', 'Flag Qty Pricing', 'Flag Bench Mark',
      'Flag Core Range', 'Flag Source', 'Flag Elect Upd', 'Flag Drum Muster', 'Flag Drum Deposit',
      'Reorder Level', 'Min Stk Level', 'Max Stk Level', 'Pack Size', 'Conv Factor',
      'Image Width', 'Image Height', 'UOM Sales', 'Purch Unit', 'Unit Of Measure', 'UOM Display',
      'Label Shelf Type', 'Label Shelf Qty', 'Label Product Type', 'Label Product Qty',
      'Supp Disc1', 'Supp Disc2', 'Supp Disc3', 'Supp Disc4', 'Supp Disc Amnt',
      'Cost BG Deal', 'Cost Store Deal', 'Sugg Retail', 'Web Price',
      'Decimals Prices', 'Decimals Costs', 'Decimals Qtys', 'EPC File', 'FOB Freight',
      'Stop Retail Rnd', 'Priced Shelf Lbl', 'Priced Item Lbl', 'Product Style',
      'Product Colour', 'Product Size Order', 'Reseller Sell Price'
    ];
    worksheetData.push(headers);

    myCatalogue.forEach(item => {
      const product = item.supplier_catalogue as any;
      const row = [
        product.product_code || '',
        product.main_apn || '',
        product.brand || '',
        product.description || '',
        product.category || '',
        product.alternate_code || '',
        product.dept || '',
        product.flc || '',
        product.manufact_code || '',
        product.supplier_alpha || '',
        product.creditor_alpha || '',
        product.cost_average || '',
        product.cost_latest || '',
        product.cost_buy || '',
        product.price_retail || '',
        product.markup_retail || '',
        product.date_altered || '',
        product.time_altered || '',
        product.date_inserted || '',
        product.time_inserted || '',
        product.date_cost_altered || '',
        product.supersede_to_code || '',
        product.second_supplier || '',
        product.sortby || '',
        product.image_code || '',
        product.buying_group_code || '',
        product.height || '',
        product.width || '',
        product.length || '',
        product.weight || '',
        product.box_height || '',
        product.box_width || '',
        product.box_length || '',
        product.gst_code || '',
        product.flag_status_2 || '',
        product.flag_rrp_update || '',
        product.flag_qty_pricing || '',
        product.flag_bench_mark || '',
        product.flag_core_range || '',
        product.flag_source || '',
        product.flag_elect_upd || '',
        product.flag_drum_muster || '',
        product.flag_drum_deposit || '',
        product.reorder_level || '',
        product.min_stk_level || '',
        product.max_stk_level || '',
        product.pack_size || '',
        product.conv_factor || '',
        product.image_width || '',
        product.image_height || '',
        product.uom_sales || '',
        product.purch_unit || '',
        product.unit_of_measure || '',
        product.uom_display || '',
        product.label_shelf_type || '',
        product.label_shelf_qty || '',
        product.label_product_type || '',
        product.label_product_qty || '',
        product.supp_disc1 || '',
        product.supp_disc2 || '',
        product.supp_disc3 || '',
        product.supp_disc4 || '',
        product.supp_disc_amnt || '',
        product.cost_bg_deal || '',
        product.cost_store_deal || '',
        product.sugg_retail || '',
        product.web_price || '',
        product.decimals_prices || '',
        product.decimals_costs || '',
        product.decimals_qtys || '',
        product.epc_file || '',
        product.fob_freight || '',
        product.stop_retail_rnd || '',
        product.priced_shelf_lbl || '',
        product.priced_item_lbl || '',
        product.product_style || '',
        product.product_colour || '',
        product.product_size_order || '',
        item.reseller_sell_price ? Number(item.reseller_sell_price).toFixed(2) : ''
      ];
      worksheetData.push(row);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

    const columnWidths = headers.map((header, index) => {
      if (index === 3) return { wch: 50 };
      if (index === 0 || index === 1) return { wch: 15 };
      return { wch: 12 };
    });
    worksheet['!cols'] = columnWidths;

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Catalogue');

    const sanitizedCompanyName = companyName.replace(/[^a-z0-9]/gi, '_');
    const filename = `${sanitizedCompanyName}_${dateStr}.xlsx`;

    XLSX.writeFile(workbook, filename);
  };

  const handleRecalculateAllPrices = async () => {
    if (!selectedCompanyId) return;

    try {
      const { data: authorizations } = await supabase
        .from('authorized_resellers')
        .select('supplier_company_id')
        .eq('reseller_company_id', selectedCompanyId);

      const authorizedSupplierIds = new Set(authorizations?.map(a => a.supplier_company_id) || []);

      const itemsToUpdate: ResellerCatalogueItem[] = [];
      const itemsToRemove: ResellerCatalogueItem[] = [];

      for (const item of myCatalogue) {
        const product = item.supplier_catalogue as any;

        if (authorizedSupplierIds.has(product.supplier_company_id)) {
          itemsToUpdate.push(item);
        } else {
          itemsToRemove.push(item);
        }
      }

      if (itemsToRemove.length > 0) {
        const removeIds = itemsToRemove.map(item => item.id);
        await supabase
          .from('reseller_catalogues')
          .delete()
          .in('id', removeIds);
      }

      for (const item of itemsToUpdate) {
        const product = item.supplier_catalogue as any;
        const discount = (item as any).discount_percent || 0;
        const newPrice = calculateResellerPrice(product.cost_buy, discount, item.reseller_markup_percent);

        await supabase
          .from('reseller_catalogues')
          .update({
            reseller_sell_price: newPrice,
          })
          .eq('id', item.id);
      }

      await loadData();

      let message = `Prices recalculated successfully. ${itemsToUpdate.length} item(s) updated`;
      if (itemsToRemove.length > 0) {
        message += `, ${itemsToRemove.length} unauthorized item(s) removed from catalogue`;
      }

      setModal({ isOpen: true, type: 'success', title: 'Success', message });
    } catch (error: any) {
      setModal({ isOpen: true, type: 'error', title: 'Error', message: 'Error: ' + error.message });
    }
  };

  const filteredProducts = availableProducts.filter(product => {
    const matchesSearch = !searchTerm ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.product_code?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = !categoryFilter || product.category === categoryFilter;

    const notInCatalogue = !myCatalogue.find(item => item.supplier_catalogue_id === product.id);

    return matchesSearch && matchesCategory && notInCatalogue;
  });

  const getPriceColor = (resellerPrice: number, supplierRRP: number) => {
    if (resellerPrice > supplierRRP) {
      return 'text-green-600 bg-green-50';
    } else {
      return 'text-red-600 bg-red-50';
    }
  };

  const selectedCompany = resellerCompanies.find(c => c.id === selectedCompanyId);

  return (
    <Layout currentPage="reseller" onNavigate={onNavigate}>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-heading font-bold text-gray-900">Reseller Interface</h2>
          <p className="text-gray-600 mt-1">Manage reseller companies and authorizations</p>
        </div>

        {isSuperAdmin && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1 mr-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Reseller Company
                </label>
                <select
                  value={selectedCompanyId}
                  onChange={(e) => setSelectedCompanyId(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00ABE4] focus:border-transparent"
                >
                  <option value="">Select a company...</option>
                  {resellerCompanies.map((company) => (
                    <option key={company.id} value={company.id}>
                      {company.company_name}
                    </option>
                  ))}
                </select>
              </div>
              <Button onClick={() => setShowAddCompany(true)}>
                <Plus className="h-4 w-4 mr-2" />
                New Company
              </Button>
            </div>

            {selectedCompany && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-semibold text-gray-900 flex items-center">
                    <UserCog className="h-5 w-5 mr-2 text-[#00ABE4]" />
                    Company Users
                  </h4>
                </div>
                {companyUsers.length === 0 ? (
                  <p className="text-gray-600 text-sm">No users in this company</p>
                ) : (
                  <div className="grid gap-3">
                    {companyUsers.map((user) => (
                      <div key={user.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{user.full_name}</p>
                          <p className="text-sm text-gray-600">{user.email}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          {user.is_company_admin && (
                            <span className="px-2 py-1 bg-[#00ABE4] text-white text-xs rounded">Admin</span>
                          )}
                          <span className={`px-2 py-1 text-xs rounded ${
                            user.password_set
                              ? 'bg-green-100 text-green-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {user.password_set ? 'Active' : 'Pending'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-6 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => handleDeleteCompany(selectedCompany.id, selectedCompany.company_name)}
                    className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                    Delete Company
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {(selectedCompanyId || !isSuperAdmin) && (
          <>
            {isSuperAdmin && selectedCompanyId && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                  <h3 className="text-xl font-heading font-bold text-gray-900">Company Users</h3>
                  <p className="text-sm text-gray-600 mt-1">View all users in {selectedCompany?.company_name}</p>
                </div>
                <div className="overflow-x-auto">
                  {companyUsers.length > 0 ? (
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Full Name
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Email
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Role
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {companyUsers.map((user) => (
                          <tr key={user.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {user.full_name}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                              {user.email}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              {user.is_company_admin ? (
                                <span className="px-2 py-1 bg-[#00ABE4] text-white text-xs rounded">Admin</span>
                              ) : (
                                <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">User</span>
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 py-1 text-xs rounded-full ${
                                user.password_set
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-yellow-100 text-yellow-800'
                              }`}>
                                {user.password_set ? 'Active' : 'Pending'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="p-8 text-center">
                      <UserCog className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600">No users in this company</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">My Catalogue</p>
                    <p className="text-3xl font-bold text-gray-900">{myCatalogue.length}</p>
                  </div>
                  <ShoppingCart className="h-12 w-12 text-[#00ABE4]" />
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Available Products</p>
                    <p className="text-3xl font-bold text-gray-900">{availableProducts.length}</p>
                  </div>
                  <Package className="h-12 w-12 text-green-600" />
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Categories</p>
                    <p className="text-3xl font-bold text-gray-900">{categories.length}</p>
                  </div>
                  <TrendingUp className="h-12 w-12 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-heading font-bold text-gray-900 mb-2">My Reseller Catalogue</h3>
                    <p className="text-sm text-gray-600 mb-1">
                      Products you've selected with your custom pricing. Green indicates your price is above supplier RRP, red indicates below.
                    </p>
                    {catalogueLastUpdated && (
                      <p className="text-xs text-gray-500">
                        Last updated: {new Date(catalogueLastUpdated).toLocaleString()}
                      </p>
                    )}
                  </div>
                  {myCatalogue.length > 0 && (
                    <div className="flex gap-2">
                      <Button
                        onClick={handleRecalculateAllPrices}
                        className="flex items-center gap-2"
                      >
                        <TrendingUp className="h-4 w-4" />
                        Recalculate Prices
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={exportToPDF}
                        className="flex items-center gap-2"
                      >
                        <FileText className="h-4 w-4" />
                        PDF
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={exportToExcel}
                        className="flex items-center gap-2"
                      >
                        <FileSpreadsheet className="h-4 w-4" />
                        Excel
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => exportToCSV(true)}
                        className="flex items-center gap-2"
                      >
                        <Download className="h-4 w-4" />
                        CSV (with headers)
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => exportToCSV(false)}
                        className="flex items-center gap-2"
                      >
                        <Download className="h-4 w-4" />
                        CSV (no headers)
                      </Button>
                    </div>
                  )}
                </div>
              </div>
              <div className="overflow-x-auto">
                {myCatalogue.length === 0 ? (
                  <div className="p-6 text-center text-gray-600">
                    No products in your catalogue yet. Browse available products below to add them.
                  </div>
                ) : (
                  <table className="w-full min-w-max">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">Product</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">Supplier</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">Buy Price</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">Supplier RRP</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">Your Discount</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">Your Markup</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">Your Price</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase whitespace-nowrap">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {myCatalogue.map((item) => {
                        const product = item.supplier_catalogue as any;
                        return (
                          <tr key={item.id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">{product.description}</div>
                              <div className="text-xs text-gray-500">{product.product_code}</div>
                            </td>
                            <td className="px-6 py-4 text-sm whitespace-nowrap">{product.supplier_company.company_name}</td>
                            <td className="px-6 py-4 text-sm font-medium whitespace-nowrap">${(product.cost_buy || 0).toFixed(2)}</td>
                            <td className="px-6 py-4 text-sm font-medium whitespace-nowrap">${(product.price_retail || 0).toFixed(2)}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="text-sm font-bold text-green-600">{(item as any).discount_percent || 0}%</span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <input
                                  type="number"
                                  step="0.1"
                                  defaultValue={item.reseller_markup_percent}
                                  onBlur={(e) => {
                                    const newValue = parseFloat(e.target.value);
                                    if (!isNaN(newValue) && newValue !== item.reseller_markup_percent) {
                                      handleUpdateMarkup(item, newValue);
                                    }
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.currentTarget.blur();
                                    }
                                  }}
                                  className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                                />
                                <span className="ml-1 text-sm text-gray-600">%</span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-3 py-1 rounded-full text-sm font-bold ${getPriceColor(item.reseller_sell_price, product.price_retail)}`}>
                                ${(item.reseller_sell_price || 0).toFixed(2)}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right whitespace-nowrap">
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => handleRemoveFromCatalogue(item.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-xl font-heading font-bold text-gray-900 mb-4">Available Supplier Products</h3>
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search products..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="overflow-x-auto">
                {filteredProducts.length === 0 ? (
                  <div className="p-6 text-center text-gray-600">
                    {availableProducts.length === 0
                      ? 'No supplier products available. Contact suppliers to get authorized access.'
                      : 'No products match your search criteria.'}
                  </div>
                ) : (
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Supplier</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Buy Price</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">RRP</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Your Discount</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {filteredProducts.slice(0, 50).map((product) => (
                        <tr key={product.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <div className="text-sm font-medium text-gray-900">{product.description}</div>
                            <div className="text-xs text-gray-500">{product.product_code}</div>
                          </td>
                          <td className="px-6 py-4 text-sm">{product.supplier_company.company_name}</td>
                          <td className="px-6 py-4 text-sm">{product.category || 'N/A'}</td>
                          <td className="px-6 py-4 text-sm font-medium">${(product.cost_buy || 0).toFixed(2)}</td>
                          <td className="px-6 py-4 text-sm font-medium">${(product.price_retail || 0).toFixed(2)}</td>
                          <td className="px-6 py-4">
                            <span className="text-sm font-bold text-green-600">{product.discount_percent}%</span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <Button
                              size="sm"
                              onClick={() => {
                                setSelectedProduct(product);
                                setShowAddProduct(true);
                              }}
                            >
                              <Plus className="h-4 w-4 mr-1" />
                              Add
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </>
        )}

        {showAddProduct && selectedProduct && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h3 className="text-xl font-heading font-bold text-gray-900 mb-4">Add to Your Catalogue</h3>
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600">Product</p>
                  <p className="font-medium">{selectedProduct.description}</p>
                  <p className="text-xs text-gray-500 mt-1">{selectedProduct.product_code}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Supplier RRP</p>
                    <p className="text-lg font-bold">${(selectedProduct.price_retail || 0).toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Your Discount</p>
                    <p className="text-lg font-bold text-green-600">{selectedProduct.discount_percent}%</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Supplier Buy Price</p>
                  <p className="text-lg font-bold">${(selectedProduct.cost_buy || 0).toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Your Cost</p>
                  <p className="text-lg font-bold text-[#00ABE4]">
                    ${calculateDiscountedPrice(selectedProduct.cost_buy || 0, selectedProduct.discount_percent || 0).toFixed(2)}
                  </p>
                </div>
                <Input
                  label="Your Markup Percentage"
                  type="number"
                  step="0.1"
                  value={markupPercent}
                  onChange={(e) => setMarkupPercent(parseFloat(e.target.value))}
                  placeholder="e.g., 25"
                />
                <div className="bg-[#E9F1FA] p-4 rounded-lg">
                  <p className="text-sm text-gray-600">Your Sell Price</p>
                  <p className="text-2xl font-bold text-[#00ABE4]">
                    ${calculateResellerPrice(
                      selectedProduct.cost_buy || 0,
                      selectedProduct.discount_percent || 0,
                      markupPercent || 0
                    ).toFixed(2)}
                  </p>
                  <p className={`text-sm mt-2 font-medium ${
                    calculateResellerPrice(selectedProduct.cost_buy || 0, selectedProduct.discount_percent || 0, markupPercent || 0) > (selectedProduct.price_retail || 0)
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}>
                    {calculateResellerPrice(selectedProduct.cost_buy || 0, selectedProduct.discount_percent || 0, markupPercent || 0) > (selectedProduct.price_retail || 0)
                      ? '✓ Above supplier RRP'
                      : '⚠ Below supplier RRP'}
                  </p>
                </div>
                <div className="flex space-x-3 pt-4">
                  <Button onClick={handleAddToMyCatalogue} className="flex-1">
                    Add to Catalogue
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setShowAddProduct(false);
                      setSelectedProduct(null);
                      setMarkupPercent(0);
                    }}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showAddCompany && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <h3 className="text-xl font-heading font-bold text-gray-900 mb-4">Create Reseller Company</h3>
              <form onSubmit={handleCreateCompany} className="space-y-4">
                <Input
                  label="Company Name"
                  value={newCompany.company_name}
                  onChange={(e) => setNewCompany({ ...newCompany, company_name: e.target.value })}
                  required
                />

                <div className="border-t pt-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-gray-900">Users</h4>
                    <Button type="button" size="sm" onClick={handleAddUser}>
                      <Plus className="h-4 w-4 mr-1" />
                      Add User
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {newCompany.users.map((user, index) => (
                      <div key={index} className="p-4 border border-gray-200 rounded-lg space-y-3">
                        <div className="flex items-start justify-between">
                          <p className="text-sm font-medium text-gray-700">User {index + 1}</p>
                          {newCompany.users.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveUser(index)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                        <Input
                          label="Full Name"
                          value={user.full_name}
                          onChange={(e) => handleUpdateUser(index, 'full_name', e.target.value)}
                          required
                        />
                        <Input
                          label="Email"
                          type="email"
                          value={user.email}
                          onChange={(e) => handleUpdateUser(index, 'email', e.target.value)}
                          required
                        />
                        <label className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={user.is_admin}
                            onChange={(e) => handleUpdateUser(index, 'is_admin', e.target.checked)}
                            className="rounded border-gray-300 text-[#00ABE4] focus:ring-[#00ABE4]"
                          />
                          <span className="text-sm text-gray-700">Company Admin</span>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex space-x-3 pt-4">
                  <Button type="submit" className="flex-1">
                    <Building2 className="h-4 w-4 mr-2" />
                    Create Company
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setShowAddCompany(false);
                      setNewCompany({ company_name: '', users: [] });
                    }}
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
