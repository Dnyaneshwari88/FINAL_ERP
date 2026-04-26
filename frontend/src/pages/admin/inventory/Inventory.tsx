import { useState, useEffect } from 'react';
import { Search, Download, Plus, Filter, Edit, Trash2 } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '@/services/api';
import { toast } from 'sonner';
import { useDashboard } from '@/layout/DashboardLayout';
import PurchaseDetail from './PurchaseDetail';
import AllocationDetail from './AllocationDetail';
import { getAllHostels, Hostel } from '@/services/hostelService';

interface InventoryItem {
  id: string;
  hostel_id: string;
  item_name: string;
  quantity: number;
  category: string;
  purchase_date: string;
  item_condition: string;
  remarks: string;
}

function InventoryList() {
  const navigate = useNavigate();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [hostelFilter, setHostelFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [hostels, setHostels] = useState<Hostel[]>([]);

  useEffect(() => {
    getAllHostels().then((data) => {
      if (Array.isArray(data)) setHostels(data);
    }).catch(() => {});
  }, []);

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (hostelFilter !== 'all') params.hostel_id = hostelFilter;
      if (categoryFilter !== 'all') params.category = categoryFilter;
      if (search) params.search = search;

      const response = await api.get('/inventory', { params });
      if (response.data.success) {
        setItems(response.data.payload);
      }
    } catch (error) {
      console.error('Error fetching inventory:', error);
      toast.error('Failed to load inventory items');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [hostelFilter, categoryFilter, search]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;

    try {
      const response = await api.delete(`/inventory/${id}`);
      if (response.data.success) {
        toast.success('Item deleted successfully');
        setItems(items.filter(item => item.id !== id));
      }
    } catch (error) {
      console.error('Error deleting item:', error);
      toast.error('Failed to delete item');
    }
  };

  // Calculate Stats
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const beddingCount = items.filter(i => i.category.toLowerCase().includes('bedding')).reduce((sum, i) => sum + i.quantity, 0);
  const furnitureCount = items.filter(i => i.category.toLowerCase().includes('furniture')).reduce((sum, i) => sum + i.quantity, 0);
  const miscCount = totalItems - beddingCount - furnitureCount;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Filters & Stats */}
      <div className="flex flex-wrap gap-3">
        <div className="w-full sm:w-48">
          <select
            value={hostelFilter}
            onChange={(e) => setHostelFilter(e.target.value)}
            className="w-full p-2 border rounded-md bg-gray-50 text-gray-700 outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="all">All Hostels</option>
            {hostels.map((h) => (
              <option key={h.id} value={String(h.id)}>{h.name}</option>
            ))}
          </select>
        </div>
        {/* Category Selector */}
        <div className="w-full sm:w-48">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full p-2 border rounded-md bg-gray-50 text-gray-700 outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="all">All Categories</option>
            <option value="Bedding">Bedding</option>
            <option value="Furniture">Furniture</option>
            <option value="Electronics">Electronics</option>
            <option value="Miscellaneous">Miscellaneous</option>
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-50 p-4 rounded-lg border flex justify-between items-center">
          <span className="text-gray-600 font-medium">Total Item</span>
          <span className="text-blue-600 font-bold text-lg">{totalItems}</span>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg border flex justify-between items-center">
          <span className="text-gray-600 font-medium">Bedding</span>
          <span className="text-blue-600 font-bold text-lg">{beddingCount}</span>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg border flex justify-between items-center">
          <span className="text-gray-600 font-medium">Furniture</span>
          <span className="text-blue-600 font-bold text-lg">{furnitureCount}</span>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg border flex justify-between items-center">
          <span className="text-gray-600 font-medium">Miscellaneous</span>
          <span className="text-blue-600 font-bold text-lg">{miscCount}</span>
        </div>
      </div>

      {/* Search & Actions */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="flex gap-2 w-full md:w-auto flex-1">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search by item / item id / Category"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-4 pr-10 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <Search className="absolute right-3 top-2.5 text-gray-400" size={18} />
          </div>
          <button className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200">
            <Filter size={20} />
          </button>
        </div>

        <div className="flex gap-3 w-full md:w-auto">
          <button
            onClick={() => navigate('/admin/inventory/add')}
            className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Plus size={18} /> Add New Item
          </button>
          <button
            type="button"
            onClick={() => toast.info('Export functionality coming soon!')}
            className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
          >
            <Download size={18} /> Download Excel
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100 text-gray-600 text-sm uppercase">
              <tr>
                <th className="py-3 px-4 text-left">Sr.No</th>
                <th className="py-3 px-4 text-left">Item ID</th>
                <th className="py-3 px-4 text-left">Item Name</th>
                <th className="py-3 px-4 text-left">Quantity</th>
                <th className="py-3 px-4 text-left">Category</th>
                <th className="py-3 px-4 text-left">Purchase Date</th>
                <th className="py-3 px-4 text-left">Condition</th>
                <th className="py-3 px-4 text-left">Remarks</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-gray-500">
                    {loading ? 'Loading...' : 'No items found'}
                  </td>
                </tr>
              ) : (
                items.map((item, index) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm font-medium">{index + 1}.</td>
                    <td className="py-3 px-4 text-sm">{item.id}</td>
                    <td className="py-3 px-4 text-sm font-medium">{item.item_name}</td>
                    <td className="py-3 px-4 text-sm">{item.quantity}</td>
                    <td className="py-3 px-4 text-sm">{item.category}</td>
                    <td className="py-3 px-4 text-sm">{item.purchase_date ? new Date(item.purchase_date).toLocaleDateString() : '-'}</td>
                    <td className="py-3 px-4 text-sm">{item.item_condition}</td>
                    <td className="py-3 px-4 text-sm">{item.remarks}</td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => navigate('/admin/inventory/add', { state: { item, isEdit: true } })}
                          className="text-gray-600 hover:text-blue-600"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="text-gray-600 hover:text-red-600"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function Inventory() {
  const { setShowTabs, activeTab, setActiveTab, setTabs } = useDashboard();
  const location = useLocation();
  const navigate = useNavigate();

  const inventoryTabs = [
    { id: 'inventory-detail', label: 'Inventory Detail' },
    { id: 'purchase-detail', label: 'Purchase Detail' },
    { id: 'allocation-detail', label: 'Allocation Detail' },
  ];

  useEffect(() => {
    setShowTabs(true);
    setTabs(inventoryTabs);

    // Sync active tab with URL path
    if (location.pathname.includes('/purchase')) {
      setActiveTab('purchase-detail');
    } else if (location.pathname.includes('/allocation')) {
      setActiveTab('allocation-detail');
    } else {
      setActiveTab('inventory-detail');
    }

    return () => {
      setShowTabs(false);
      setTabs([]);
    };
  }, [location.pathname]);

  // Handle tab navigation when activeTab changes
  useEffect(() => {
    const currentPath = location.pathname;

    // Navigate based on activeTab if it doesn't match current path
    if (activeTab === 'inventory-detail' && !currentPath.endsWith('/inventory')) {
      navigate('/admin/inventory');
    } else if (activeTab === 'purchase-detail' && !currentPath.includes('/purchase')) {
      navigate('/admin/inventory/purchase');
    } else if (activeTab === 'allocation-detail' && !currentPath.includes('/allocation')) {
      navigate('/admin/inventory/allocation');
    }
  }, [activeTab]);

  const renderContent = () => {
    // Render based on path for reliability
    if (location.pathname.includes('/purchase')) return <PurchaseDetail />;
    if (location.pathname.includes('/allocation')) return <AllocationDetail />;
    return <InventoryList />;
  };

  return (
    <div className="w-full">
      {renderContent()}
    </div>
  );
}