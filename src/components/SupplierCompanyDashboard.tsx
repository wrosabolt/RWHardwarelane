import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Layout } from './Layout';
import { Button } from './Button';
import { Input } from './Input';
import { Modal } from './Modal';
import { CatalogueTableFull } from './CatalogueTableFull';
import { Upload, Users, Package, Plus, Trash2, Eye, Search, Edit2, Check, X } from 'lucide-react';

interface CompanyUser {
  id: string;
  full_name: string;
  email: string;
  is_company_admin: boolean;
  password_set: boolean;
}

interface AuthorizedReseller {
  id: string;
  reseller_company_id: string;
  reseller: {
    company_name: string;
  };
}

interface DiscountRule {
  id: string;
  reseller_company_id: string;
  category: string;
  discount_percent: number;
  reseller: {
    company_name: string;
  };
}

interface CatalogueProduct {
  id: string;
  product_code: string;
  main_apn: string;
  brand: string;
  alternate_code: string;
  dept: string;
  flc: string;
  description: string;
  manufact_code: string;
  supplier_alpha: string;
  creditor_alpha: string;
  category: string;
  date_altered: string;
  time_altered: string;
  date_inserted: string;
  time_inserted: string;
  supersede_to_code: string;
  second_supplier: string;
  sortby: string;
  image_code: string;
  buying_group_code: string;
  cost_average: number;
  cost_latest: number;
  cost_buy: number;
  price_retail: number;
  markup_retail: number;
  height: number;
  width: number;
  gst_code: string;
  flag_status_2: string;
  weight: number;
  length: number;
  reorder_level: number;
  flag_rrp_update: string;
  image_width: number;
  image_height: number;
  min_stk_level: number;
  max_stk_level: number;
  uom_sales: string;
  pack_size: number;
  purch_unit: string;
  flag_qty_pricing: string;
  conv_factor: number;
  epc_file: string;
  supp_disc1: number;
  supp_disc2: number;
  supp_disc3: number;
  supp_disc4: number;
  label_shelf_type: string;
  label_shelf_qty: number;
  label_product_type: string;
  label_product_qty: number;
  flag_bench_mark: string;
  flag_core_range: string;
  flag_source: string;
  flag_elect_upd: string;
  date_cost_altered: string;
  flag_drum_muster: string;
  flag_drum_deposit: string;
  cost_bg_deal: number;
  cost_store_deal: number;
  decimals_prices: number;
  decimals_costs: number;
  decimals_qtys: number;
  fob_freight: number;
  stop_retail_rnd: number;
  supp_disc_amnt: number;
  sugg_retail: number;
  priced_shelf_lbl: string;
  priced_item_lbl: string;
  unit_of_measure: string;
  uom_display: string;
  web_price: number;
  box_height: number;
  box_width: number;
  box_length: number;
  product_style: string;
  product_colour: string;
  product_size_order: string;
}

export function SupplierCompanyDashboard() {
  const { profile } = useAuth();
  const companyId = profile?.company_id || '';
  const companyName = profile?.company.company_name || '';

  const [catalogueCount, setCatalogueCount] = useState(0);
  const [companyUsers, setCompanyUsers] = useState<CompanyUser[]>([]);
  const [authorizedResellers, setAuthorizedResellers] = useState<AuthorizedReseller[]>([]);
  const [discountRules, setDiscountRules] = useState<DiscountRule[]>([]);
  const [allResellers, setAllResellers] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [showAddUser, setShowAddUser] = useState(false);
  const [showAddReseller, setShowAddReseller] = useState(false);
  const [showAddDiscount, setShowAddDiscount] = useState(false);
  const [showUploadCatalogue, setShowUploadCatalogue] = useState(false);
  const [showViewCatalogue, setShowViewCatalogue] = useState(false);
  const [showUsersModal, setShowUsersModal] = useState(false);
  const [showResellersModal, setShowResellersModal] = useState(false);
  const [showDiscountsModal, setShowDiscountsModal] = useState(false);
  const [selectedReseller, setSelectedReseller] = useState('');
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [catalogueProducts, setCatalogueProducts] = useState<CatalogueProduct[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [discountSearchTerm, setDiscountSearchTerm] = useState('');
  const [loadingCatalogue, setLoadingCatalogue] = useState(false);
  const [editingDiscountId, setEditingDiscountId] = useState<string | null>(null);
  const [editingDiscountValue, setEditingDiscountValue] = useState<number>(0);

  const [newUser, setNewUser] = useState({
    full_name: '',
    email: '',
  });

  const [newDiscount, setNewDiscount] = useState({
    resellerId: '',
    category: '',
    percent: 0,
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

  useEffect(() => {
    if (companyId) {
      loadCompanyData();
    }
  }, [companyId]);

  const loadCompanyData = async () => {
    const { count } = await supabase
      .from('supplier_catalogues')
      .select('*', { count: 'exact', head: true })
      .eq('supplier_company_id', companyId);

    setCatalogueCount(count || 0);

    const { data: users } = await supabase
      .from('users')
      .select('id, full_name, email, is_company_admin, password_set')
      .eq('company_id', companyId)
      .order('full_name');

    setCompanyUsers(users || []);

    const { data: resellers } = await supabase
      .from('authorized_resellers')
      .select('*, reseller:companies!reseller_company_id(company_name)')
      .eq('supplier_company_id', companyId);

    setAuthorizedResellers(resellers || []);

    const { data: discounts } = await supabase
      .from('discount_rules')
      .select('*, reseller:companies!reseller_company_id(company_name)')
      .eq('supplier_company_id', companyId);

    setDiscountRules(discounts || []);

    const { data: allResellerCompanies } = await supabase
      .from('companies')
      .select('*')
      .eq('company_type', 'reseller');

    setAllResellers(allResellerCompanies || []);

    const { data: cats } = await supabase
      .from('supplier_catalogues')
      .select('category')
      .eq('supplier_company_id', companyId)
      .not('category', 'is', null);

    const uniqueCategories = [...new Set(cats?.map(c => c.category).filter(Boolean))];
    setCategories(uniqueCategories as string[]);
  };

  const loadAllResellers = async () => {
    const { data: allResellerCompanies } = await supabase
      .from('companies')
      .select('*')
      .eq('company_type', 'reseller')
      .order('company_name');

    setAllResellers(allResellerCompanies || []);
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newUser.full_name.trim() || !newUser.email.trim()) {
      setModal({ isOpen: true, type: 'error', title: 'Error', message: 'Please fill in all fields' });
      return;
    }

    try {
      const { data: existingUser } = await supabase
        .from('users')
        .select('email')
        .ilike('email', newUser.email.trim())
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

      const { data: { session } } = await supabase.auth.getSession();

      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({
          email: newUser.email,
          fullName: newUser.full_name,
          companyId: companyId,
          isCompanyAdmin: false,
        }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Failed to create user');

      await loadCompanyData();
      setShowAddUser(false);
      setNewUser({ full_name: '', email: '' });
      setModal({ isOpen: true, type: 'success', title: 'Success', message: 'User created successfully! They will receive an email to set their password.' });
    } catch (error: any) {
      setModal({ isOpen: true, type: 'error', title: 'Error', message: 'Error creating user: ' + error.message });
    }
  };

  const handleDeleteUser = (userId: string, userName: string) => {
    setModal({
      isOpen: true,
      type: 'confirm',
      title: 'Delete User',
      message: `Delete user ${userName}? This cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      onConfirm: async () => {
        try {
          const { data: { session } } = await supabase.auth.getSession();

          const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/delete-auth-user`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${session?.access_token}`,
            },
            body: JSON.stringify({ userId }),
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to delete auth user');
          }

          const { error } = await supabase
            .from('users')
            .delete()
            .eq('id', userId);

          if (error) throw error;

          await loadCompanyData();
          setModal({ isOpen: true, type: 'success', title: 'Success', message: 'User deleted successfully' });
        } catch (error: any) {
          setModal({ isOpen: true, type: 'error', title: 'Error', message: 'Error deleting user: ' + error.message });
        }
      }
    });
  };

  const handleAddReseller = async () => {
    if (!selectedReseller || !companyId) return;

    try {
      const { error } = await supabase
        .from('authorized_resellers')
        .insert({
          supplier_company_id: companyId,
          reseller_company_id: selectedReseller,
        });

      if (error) throw error;

      await loadCompanyData();
      setShowAddReseller(false);
      setSelectedReseller('');
      setModal({ isOpen: true, type: 'success', title: 'Success', message: 'Reseller authorized successfully' });
    } catch (error: any) {
      setModal({ isOpen: true, type: 'error', title: 'Error', message: 'Error: ' + error.message });
    }
  };

  const handleRemoveReseller = (id: string) => {
    setModal({
      isOpen: true,
      type: 'confirm',
      title: 'Remove Authorization',
      message: 'Remove authorization for this reseller?',
      confirmText: 'Remove',
      cancelText: 'Cancel',
      onConfirm: async () => {
        try {
          const { error } = await supabase
            .from('authorized_resellers')
            .delete()
            .eq('id', id);

          if (error) throw error;

          await loadCompanyData();
          setModal({ isOpen: true, type: 'success', title: 'Success', message: 'Reseller removed successfully' });
        } catch (error: any) {
          setModal({ isOpen: true, type: 'error', title: 'Error', message: 'Error: ' + error.message });
        }
      }
    });
  };

  const handleAddDiscount = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { error } = await supabase
        .from('discount_rules')
        .insert({
          supplier_company_id: companyId,
          reseller_company_id: newDiscount.resellerId,
          category: newDiscount.category,
          discount_percent: newDiscount.percent,
        });

      if (error) throw error;

      await loadCompanyData();
      setShowAddDiscount(false);
      setNewDiscount({ resellerId: '', category: '', percent: 0 });
      setModal({ isOpen: true, type: 'success', title: 'Success', message: 'Discount rule added successfully' });
    } catch (error: any) {
      setModal({ isOpen: true, type: 'error', title: 'Error', message: 'Error: ' + error.message });
    }
  };

  const handleDeleteDiscount = (id: string) => {
    setModal({
      isOpen: true,
      type: 'confirm',
      title: 'Delete Discount Rule',
      message: 'Delete this discount rule?',
      confirmText: 'Delete',
      cancelText: 'Cancel',
      onConfirm: async () => {
        try {
          const { error } = await supabase
            .from('discount_rules')
            .delete()
            .eq('id', id);

          if (error) throw error;

          await loadCompanyData();
          setModal({ isOpen: true, type: 'success', title: 'Success', message: 'Discount rule deleted successfully' });
        } catch (error: any) {
          setModal({ isOpen: true, type: 'error', title: 'Error', message: 'Error: ' + error.message });
        }
      }
    });
  };

  const handleUpdateDiscount = async (id: string, newPercent: number) => {
    if (newPercent < 0 || newPercent > 100) {
      setModal({ isOpen: true, type: 'error', title: 'Error', message: 'Discount must be between 0 and 100%' });
      return;
    }

    try {
      const { error } = await supabase
        .from('discount_rules')
        .update({ discount_percent: newPercent })
        .eq('id', id);

      if (error) throw error;

      await loadCompanyData();
      setEditingDiscountId(null);
      setModal({ isOpen: true, type: 'success', title: 'Success', message: 'Discount updated successfully' });
    } catch (error: any) {
      setModal({ isOpen: true, type: 'error', title: 'Error', message: 'Error: ' + error.message });
    }
  };

  const startEditingDiscount = (id: string, currentPercent: number) => {
    setEditingDiscountId(id);
    setEditingDiscountValue(currentPercent);
  };

  const cancelEditingDiscount = () => {
    setEditingDiscountId(null);
    setEditingDiscountValue(0);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setCsvFile(e.target.files[0]);
    }
  };

  const parseCSV = (text: string): any[] => {
    const lines = text.split('\n');
    if (lines.length < 2) return [];

    const headers = lines[0].split(',');
    const data = [];

    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;

      const values = lines[i].split(',');
      const row: any = {};

      headers.forEach((header, index) => {
        const cleanHeader = header.trim().toLowerCase().replace(/[()]/g, '').replace(/\s+/g, '_');
        row[cleanHeader] = values[index]?.trim() || null;
      });

      data.push(row);
    }

    return data;
  };

  const loadCatalogueProducts = async () => {
    if (!companyId) return;

    setLoadingCatalogue(true);

    try {
      const { data, error } = await supabase
        .from('supplier_catalogues')
        .select('*')
        .eq('supplier_company_id', companyId)
        .order('brand', { ascending: true });

      if (error) throw error;

      setCatalogueProducts(data || []);
    } catch (error: any) {
      setModal({ isOpen: true, type: 'error', title: 'Error', message: 'Error loading catalogue: ' + error.message });
    } finally {
      setLoadingCatalogue(false);
    }
  };

  const handleUploadCSV = async () => {
    if (!csvFile || !companyId) return;

    setUploading(true);

    try {
      const text = await csvFile.text();
      const data = parseCSV(text);

      if (data.length === 0) {
        throw new Error('No data found in CSV file');
      }

      await supabase
        .from('supplier_catalogues')
        .delete()
        .eq('supplier_company_id', companyId);

      const parseNumber = (value: any) => {
        if (!value || value === '') return null;
        const num = parseFloat(value);
        return isNaN(num) ? null : num;
      };

      const catalogueData = data.map(row => ({
        supplier_company_id: companyId,
        product_code: row.product_codek002 || row.product_code || null,
        main_apn: row.main_apnf003 || row.main_apn || null,
        brand: row.brand001 || row.brand || null,
        alternate_code: row.alternate_code003 || row.alternate_code || null,
        dept: row.dept004 || row.dept || null,
        flc: row.flc005 || row.flc || null,
        description: row.description006 || row.description || null,
        manufact_code: row.manufact_code008 || row.manufact_code || null,
        supplier_alpha: row.supplier_alpha009 || row.supplier_alpha || null,
        creditor_alpha: row.creditor_alpha010 || row.creditor_alpha || null,
        category: row.category011 || row.category || null,
        date_altered: row.date_altered012 || row.date_altered || null,
        time_altered: row.time_altered013 || row.time_altered || null,
        date_inserted: row.date_inserted014 || row.date_inserted || null,
        time_inserted: row.time_inserted015 || row.time_inserted || null,
        supersede_to_code: row.supersede_to_code016 || row.supersede_to_code || null,
        second_supplier: row['2nd_supplier017'] || row.second_supplier || null,
        sortby: row.sortby018 || row.sortby || null,
        image_code: row.image_code022 || row.image_code || null,
        buying_group_code: row.buying_group_code023 || row.buying_group_code || null,
        cost_average: parseNumber(row.cost_average024 || row.cost_average),
        cost_latest: parseNumber(row.cost_latest025 || row.cost_latest),
        cost_buy: parseNumber(row.cost_buy026 || row.cost_buy),
        price_retail: parseNumber(row.price_retail027 || row.price_retail),
        markup_retail: parseNumber(row.markup_retail030 || row.markup_retail),
        height: parseNumber(row.height032 || row.height),
        width: parseNumber(row.width033 || row.width),
        gst_code: row.gst_code040 || row.gst_code || null,
        flag_status_2: row.flag_status_2042 || row.flag_status_2 || null,
        weight: parseNumber(row.weight045 || row.weight),
        length: parseNumber(row.length046 || row.length),
        reorder_level: parseNumber(row.reorder_level047 || row.reorder_level),
        flag_rrp_update: row.flag_rrp_update048 || row.flag_rrp_update || null,
        image_width: parseNumber(row.image_width051 || row.image_width),
        image_height: parseNumber(row.image_height052 || row.image_height),
        min_stk_level: parseNumber(row.min_stk_level053 || row.min_stk_level),
        max_stk_level: parseNumber(row.max_stk_level054 || row.max_stk_level),
        uom_sales: row.uom_sales056 || row.uom_sales || null,
        pack_size: parseNumber(row.pack_size057 || row.pack_size),
        purch_unit: row.purch_unit059 || row.purch_unit || null,
        flag_qty_pricing: row.flag_qty_pricing060 || row.flag_qty_pricing || null,
        conv_factor: parseNumber(row.conv_factor074 || row.conv_factor),
        epc_file: row.epc_file075 || row.epc_file || null,
        supp_disc1: parseNumber(row.supp_disc1078 || row.supp_disc1),
        supp_disc2: parseNumber(row.supp_disc2079 || row.supp_disc2),
        supp_disc3: parseNumber(row.supp_disc3080 || row.supp_disc3),
        supp_disc4: parseNumber(row.supp_disc4081 || row.supp_disc4),
        label_shelf_type: row.label_shelf_type083 || row.label_shelf_type || null,
        label_shelf_qty: parseNumber(row.label_shelf_qty084 || row.label_shelf_qty),
        label_product_type: row.label_product_type085 || row.label_product_type || null,
        label_product_qty: parseNumber(row.label_product_qty086 || row.label_product_qty),
        flag_bench_mark: row.flag_bench_mark087 || row.flag_bench_mark || null,
        flag_core_range: row.flag_core_range088 || row.flag_core_range || null,
        flag_source: row.flag_source089 || row.flag_source || null,
        flag_elect_upd: row.flag_elect_upd096 || row.flag_elect_upd || null,
        date_cost_altered: row.date_cost_altered097 || row.date_cost_altered || null,
        flag_drum_muster: row.flag_drum_muster100 || row.flag_drum_muster || null,
        flag_drum_deposit: row.flag_drum_deposit101 || row.flag_drum_deposit || null,
        cost_bg_deal: parseNumber(row.costbg_deal106 || row.cost_bg_deal),
        cost_store_deal: parseNumber(row.coststore_deal107 || row.cost_store_deal),
        decimals_prices: parseNumber(row.decimals_prices123 || row.decimals_prices),
        decimals_costs: parseNumber(row.decimals_costs124 || row.decimals_costs),
        decimals_qtys: parseNumber(row.decimals_qtys125 || row.decimals_qtys),
        fob_freight: parseNumber(row.fob_freight126 || row.fob_freight),
        stop_retail_rnd: parseNumber(row.stop_retailrnd128 || row.stop_retail_rnd),
        supp_disc_amnt: parseNumber(row.supp_discamnt167 || row.supp_disc_amnt),
        sugg_retail: parseNumber(row.sugg_retail173 || row.sugg_retail),
        priced_shelf_lbl: row.priced_shelflbl174 || row.priced_shelf_lbl || null,
        priced_item_lbl: row.priced_itemlbl175 || row.priced_item_lbl || null,
        unit_of_measure: row.unitof_measure187 || row.unit_of_measure || null,
        uom_display: row.uom_display188 || row.uom_display || null,
        web_price: parseNumber(row.web_price192 || row.web_price),
        box_height: parseNumber(row.box_height193 || row.box_height),
        box_width: parseNumber(row.box_width194 || row.box_width),
        box_length: parseNumber(row.box_length195 || row.box_length),
        product_style: row.product_stylef471 || row.product_style || null,
        product_colour: row.product_colourf472 || row.product_colour || null,
        product_size_order: row.product_size_orderf473 || row.product_size_order || null,
      }));

      const { error } = await supabase
        .from('supplier_catalogues')
        .insert(catalogueData);

      if (error) throw error;

      await loadCompanyData();
      setShowUploadCatalogue(false);
      setCsvFile(null);
      setModal({ isOpen: true, type: 'success', title: 'Success', message: `Successfully uploaded ${catalogueData.length} products` });
    } catch (error: any) {
      setModal({ isOpen: true, type: 'error', title: 'Error', message: 'Error uploading CSV: ' + error.message });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Layout showCompanyName={true} companyName={companyName}>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-heading font-bold text-gray-900">{companyName}</h2>
          <p className="text-gray-600 mt-1">Manage your product catalogue and authorized resellers</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-gray-600">Company Users</p>
                <p className="text-3xl font-bold text-gray-900">{companyUsers.length}</p>
              </div>
              <Users className="h-12 w-12 text-[#00ABE4]" />
            </div>
            <Button onClick={() => setShowUsersModal(true)} className="w-full">
              Manage Users
            </Button>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-gray-600">Authorized Resellers</p>
                <p className="text-3xl font-bold text-gray-900">{authorizedResellers.length}</p>
              </div>
              <Users className="h-12 w-12 text-green-600" />
            </div>
            <Button onClick={() => setShowResellersModal(true)} className="w-full">
              Manage Resellers
            </Button>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-gray-600">Discount Rules</p>
                <p className="text-3xl font-bold text-gray-900">{discountRules.length}</p>
              </div>
              <Package className="h-12 w-12 text-orange-600" />
            </div>
            <Button onClick={() => setShowDiscountsModal(true)} className="w-full">
              Manage Discounts
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Catalogue Products</p>
                <p className="text-3xl font-bold text-gray-900">{catalogueCount}</p>
              </div>
              <Package className="h-12 w-12 text-[#00ABE4]" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Company Stats</p>
                <p className="text-3xl font-bold text-gray-900">{companyUsers.length + authorizedResellers.length}</p>
              </div>
              <Users className="h-12 w-12 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-heading font-bold text-gray-900">Product Catalogue</h3>
            <div className="flex space-x-3">
              {catalogueCount > 0 && (
                <Button variant="secondary" onClick={() => {
                  setShowViewCatalogue(true);
                  loadCatalogueProducts();
                }}>
                  <Eye className="h-4 w-4 mr-2" />
                  View Catalogue
                </Button>
              )}
              <Button onClick={() => setShowUploadCatalogue(true)}>
                <Upload className="h-4 w-4 mr-2" />
                Upload CSV
              </Button>
            </div>
          </div>
          <p className="text-gray-600">
            {catalogueCount > 0
              ? `Catalogue contains ${catalogueCount} products. Upload a new CSV to update.`
              : 'No products in catalogue. Upload a CSV file to get started.'}
          </p>
        </div>

        {showAddUser && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h3 className="text-xl font-heading font-bold text-gray-900 mb-4">Add New User</h3>
              <form onSubmit={handleAddUser} className="space-y-4">
                <Input
                  label="Full Name"
                  value={newUser.full_name}
                  onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })}
                  required
                />
                <Input
                  label="Email"
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  required
                />
                <div className="flex space-x-3 pt-4">
                  <Button type="submit" className="flex-1">
                    Create User
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setShowAddUser(false);
                      setNewUser({ full_name: '', email: '' });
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

        {showAddReseller && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h3 className="text-xl font-heading font-bold text-gray-900 mb-4">Authorize Reseller</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Select Reseller Company
                  </label>
                  <select
                    value={selectedReseller}
                    onChange={(e) => setSelectedReseller(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="">Choose a reseller</option>
                    {allResellers
                      .filter(r => !authorizedResellers.find(a => a.reseller_company_id === r.id))
                      .map((reseller) => (
                        <option key={reseller.id} value={reseller.id}>
                          {reseller.company_name}
                        </option>
                      ))}
                  </select>
                </div>
                <div className="flex space-x-3 pt-4">
                  <Button onClick={handleAddReseller} disabled={!selectedReseller} className="flex-1">
                    Authorize
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => setShowAddReseller(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showUploadCatalogue && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h3 className="text-xl font-heading font-bold text-gray-900 mb-4">Upload Product Catalogue</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select CSV File
                  </label>
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div className="bg-[#E9F1FA] border border-[#00ABE4] rounded-lg p-4">
                  <p className="text-sm text-[#00ABE4]">
                    <strong>Note:</strong> Uploading a new CSV will replace the entire existing catalogue.
                  </p>
                </div>
                <div className="flex space-x-3 pt-4">
                  <Button
                    onClick={handleUploadCSV}
                    disabled={!csvFile || uploading}
                    className="flex-1"
                  >
                    {uploading ? 'Uploading...' : 'Upload'}
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setShowUploadCatalogue(false);
                      setCsvFile(null);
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

        {showViewCatalogue && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50" style={{ padding: '2rem' }}>
            <div className="bg-white rounded-lg h-full flex flex-col" style={{ minWidth: 0 }}>
              <div className="flex items-center justify-between p-6 pb-4 border-b border-gray-200" style={{ flexShrink: 0 }}>
                <h3 className="text-xl font-heading font-bold text-gray-900">Product Catalogue - All Columns [SCROLL TEST]</h3>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setShowViewCatalogue(false);
                    setSearchTerm('');
                  }}
                >
                  Close
                </Button>
              </div>

              <div className="px-6 py-4 border-b border-gray-200" style={{ flexShrink: 0 }}>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by product code, brand, description, or category..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00ABE4] focus:border-[#00ABE4]"
                  />
                </div>
              </div>

              {loadingCatalogue ? (
                <div className="text-center py-8">
                  <p className="text-gray-600">Loading catalogue...</p>
                </div>
              ) : (
                <div className="flex-1 p-6" style={{ overflow: 'auto', minHeight: 0, minWidth: 0 }}>
                  <CatalogueTableFull
                    products={catalogueProducts.filter(product => {
                      if (!searchTerm) return true;
                      const search = searchTerm.toLowerCase();
                      return (
                        product.product_code?.toLowerCase().includes(search) ||
                        product.brand?.toLowerCase().includes(search) ||
                        product.description?.toLowerCase().includes(search) ||
                        product.category?.toLowerCase().includes(search) ||
                        product.main_apn?.toLowerCase().includes(search)
                      );
                    })}
                  />
                  {catalogueProducts.filter(product => {
                    if (!searchTerm) return true;
                    const search = searchTerm.toLowerCase();
                    return (
                      product.product_code?.toLowerCase().includes(search) ||
                      product.brand?.toLowerCase().includes(search) ||
                      product.description?.toLowerCase().includes(search) ||
                      product.category?.toLowerCase().includes(search) ||
                      product.main_apn?.toLowerCase().includes(search)
                    );
                  }).length === 0 && (
                    <div className="text-center py-8">
                      <p className="text-gray-600">No products found matching your search.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {showAddDiscount && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h3 className="text-xl font-heading font-bold text-gray-900 mb-4">Add Discount Rule</h3>
              <form onSubmit={handleAddDiscount} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reseller
                  </label>
                  <select
                    value={newDiscount.resellerId}
                    onChange={(e) => setNewDiscount({ ...newDiscount, resellerId: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    required
                  >
                    <option value="">Select reseller</option>
                    {authorizedResellers.map((auth) => (
                      <option key={auth.reseller_company_id} value={auth.reseller_company_id}>
                        {auth.reseller.company_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    value={newDiscount.category}
                    onChange={(e) => setNewDiscount({ ...newDiscount, category: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <Input
                  label="Discount Percentage"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={newDiscount.percent}
                  onChange={(e) => setNewDiscount({ ...newDiscount, percent: parseFloat(e.target.value) })}
                  required
                />
                <div className="flex space-x-3 pt-4">
                  <Button type="submit" className="flex-1">
                    Add Discount
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setShowAddDiscount(false)}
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

      {showUsersModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-40" onClick={() => setShowUsersModal(false)}>
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-heading font-bold text-gray-900">Company Users</h3>
                <p className="text-sm text-gray-600 mt-1">Manage users in your company</p>
              </div>
              <div className="flex items-center space-x-3">
                <Button onClick={() => setShowAddUser(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add User
                </Button>
                <button onClick={() => setShowUsersModal(false)} className="text-gray-400 hover:text-gray-600">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="overflow-auto max-h-[calc(90vh-120px)]">
              {companyUsers.length > 0 ? (
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200 sticky top-0">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Full Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {companyUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {user.full_name}
                          {user.is_company_admin && (
                            <span className="ml-2 px-2 py-1 bg-[#00ABE4] text-white text-xs rounded">Admin</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {user.email}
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
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleDeleteUser(user.id, user.full_name)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="p-12 text-center">
                  <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 text-lg">No users yet</p>
                  <p className="text-sm text-gray-500 mt-2">Click "Add User" to add users to your company</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showResellersModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-40" onClick={() => setShowResellersModal(false)}>
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-heading font-bold text-gray-900">Authorized Resellers</h3>
                <p className="text-sm text-gray-600 mt-1">Manage which reseller companies can access your catalogue</p>
              </div>
              <div className="flex items-center space-x-3">
                <Button onClick={() => {
                  setShowAddReseller(true);
                  loadAllResellers();
                }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Reseller
                </Button>
                <button onClick={() => setShowResellersModal(false)} className="text-gray-400 hover:text-gray-600">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="overflow-auto max-h-[calc(90vh-120px)]">
              {authorizedResellers.length > 0 ? (
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200 sticky top-0">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Reseller Company
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {authorizedResellers.map((reseller) => (
                      <tr key={reseller.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {reseller.reseller.company_name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleRemoveReseller(reseller.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="p-12 text-center">
                  <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 text-lg">No authorized resellers yet</p>
                  <p className="text-sm text-gray-500 mt-2">Click "Add Reseller" to authorize reseller companies</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showDiscountsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-40" onClick={() => setShowDiscountsModal(false)}>
          <div className="bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-xl font-heading font-bold text-gray-900">Reseller Discounts</h3>
                  <p className="text-sm text-gray-600 mt-1">Set category-specific discounts for each reseller</p>
                </div>
                <div className="flex items-center space-x-3">
                  <Button onClick={() => setShowAddDiscount(true)} disabled={authorizedResellers.length === 0}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Discount
                  </Button>
                  <button onClick={() => setShowDiscountsModal(false)} className="text-gray-400 hover:text-gray-600">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              {discountRules.length > 0 && (
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by company or category..."
                    value={discountSearchTerm}
                    onChange={(e) => setDiscountSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00ABE4] focus:border-transparent"
                  />
                </div>
              )}
            </div>
            <div className="overflow-auto max-h-[calc(90vh-200px)]">
              {discountRules.length > 0 ? (
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200 sticky top-0">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Reseller Company
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Category
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Discount %
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {discountRules
                      .filter(rule => {
                        if (!discountSearchTerm) return true;
                        const search = discountSearchTerm.toLowerCase();
                        return (
                          rule.reseller.company_name.toLowerCase().includes(search) ||
                          rule.category.toLowerCase().includes(search)
                        );
                      })
                      .map((rule) => (
                        <tr key={rule.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {rule.reseller.company_name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {rule.category}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            {editingDiscountId === rule.id ? (
                              <div className="flex items-center space-x-2">
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  step="0.01"
                                  value={editingDiscountValue}
                                  onChange={(e) => setEditingDiscountValue(parseFloat(e.target.value) || 0)}
                                  className="w-20 px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-[#00ABE4] focus:border-transparent"
                                  autoFocus
                                />
                                <span className="text-gray-600">%</span>
                              </div>
                            ) : (
                              <span className="font-medium text-green-600">{rule.discount_percent}%</span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                            <div className="flex items-center justify-end space-x-2">
                              {editingDiscountId === rule.id ? (
                                <>
                                  <button
                                    onClick={() => handleUpdateDiscount(rule.id, editingDiscountValue)}
                                    className="text-green-600 hover:text-green-800 p-1"
                                    title="Save"
                                  >
                                    <Check className="h-5 w-5" />
                                  </button>
                                  <button
                                    onClick={cancelEditingDiscount}
                                    className="text-gray-600 hover:text-gray-800 p-1"
                                    title="Cancel"
                                  >
                                    <X className="h-5 w-5" />
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    onClick={() => startEditingDiscount(rule.id, rule.discount_percent)}
                                    className="text-[#00ABE4] hover:text-[#0088b8] p-1"
                                    title="Edit"
                                  >
                                    <Edit2 className="h-4 w-4" />
                                  </button>
                                  <Button
                                    variant="danger"
                                    size="sm"
                                    onClick={() => handleDeleteDiscount(rule.id)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              ) : (
                <div className="p-12 text-center">
                  <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 text-lg">
                    {authorizedResellers.length === 0
                      ? 'No authorized resellers'
                      : 'No discount rules yet'}
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    {authorizedResellers.length === 0
                      ? 'Add resellers first to create discount rules'
                      : 'Click "Add Discount" to create category-specific discounts for resellers'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
