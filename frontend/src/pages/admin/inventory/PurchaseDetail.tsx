import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Download, Plus, Filter, Upload, Edit, Trash2 } from 'lucide-react';
import api from '@/services/api';
import { toast } from 'sonner';
import { getAllHostels, Hostel } from '@/services/hostelService';

interface PurchaseRecord {
    id: number;
    purchase_id: string;
    hostel_id: string;
    item_name: string;
    quantity: number;
    purchase_date: string;
    vendor_name: string;
    total_cost: string; // Decimal comes as string from JSON often
    payment_mode: string;
    invoice_path: string | null;
    remarks: string;
}

export default function PurchaseDetail() {
    const navigate = useNavigate();
    const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');
    const [hostelFilter, setHostelFilter] = useState('all');
    const [hostels, setHostels] = useState<Hostel[]>([]);

    useEffect(() => {
        getAllHostels().then((data) => {
            if (Array.isArray(data)) setHostels(data);
        }).catch(() => {});
    }, []);

    const fetchPurchases = async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (hostelFilter !== 'all') params.hostel_id = hostelFilter;
            if (search) params.search = search;

            const response = await api.get('/purchase', { params });
            if (response.data.success) {
                setPurchases(response.data.payload);
            }
        } catch (error) {
            console.error('Error fetching purchases:', error);
            toast.error('Failed to load purchase records');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPurchases();
    }, [hostelFilter, search]);

    const handleDelete = async (id: number) => {
        if (!window.confirm('Are you sure you want to delete this purchase record?')) return;
        try {
            const response = await api.delete(`/purchase/${id}`);
            if (response.data.success) {
                toast.success('Purchase record deleted');
                setPurchases(purchases.filter(p => p.id !== id));
            }
        } catch (error) {
            console.error('Error deleting purchase:', error);
            toast.error('Failed to delete purchase record');
        }
    };

    const handleInvoiceDownload = (path: string | null) => {
        if (!path) {
            toast.error('No invoice uploaded');
            return;
        }
        // Construct backend URL for file
        const url = `http://localhost:3001/${path.replace(/\\/g, '/')}`;
        window.open(url, '_blank');
    };

    // Stats
    const totalPurchaseCount = purchases.length;
    const totalExpense = purchases.reduce((sum, p) => sum + Number(p.total_cost), 0);
    const uniqueVendors = new Set(purchases.map(p => p.vendor_name)).size;

    return (
        <div className="space-y-6">
            {/* Filters & Stats */}
            <div className="space-y-6 mb-8">
                <div className="flex gap-4 items-center justify-between">
                    <div className="w-48">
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
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-4 rounded-lg border shadow-sm flex justify-between items-center">
                        <span className="text-gray-600 font-medium">Total Purchase</span>
                        <span className="text-blue-600 font-bold text-xl">{totalPurchaseCount}</span>
                    </div>
                    <div className="bg-white p-4 rounded-lg border shadow-sm flex justify-between items-center">
                        <span className="text-gray-600 font-medium">Total Expense</span>
                        <span className="text-blue-600 font-bold text-xl">Rs {totalExpense.toLocaleString()}</span>
                    </div>
                    <div className="bg-white p-4 rounded-lg border shadow-sm flex justify-between items-center">
                        <span className="text-gray-600 font-medium">Vendors</span>
                        <span className="text-blue-600 font-bold text-xl">{uniqueVendors}</span>
                    </div>
                </div>

                {/* Search & Actions */}
                <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
                    <div className="flex gap-2 w-full md:w-auto flex-1">
                        <div className="relative flex-1 max-w-md">
                            <input
                                type="text"
                                placeholder="Search"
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
                            onClick={() => navigate('/admin/inventory/purchase/add')}
                            className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                        >
                            <Plus size={18} /> Add Purchase Record
                        </button>
                        <button
                            onClick={() => toast.info('Export coming soon')}
                            className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
                        >
                            <Download size={18} /> Download Excel
                        </button>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-2 mb-4">
                <h3 className="text-lg font-medium text-gray-700">List of Purchase Detail</h3>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-100 text-gray-600 text-sm uppercase">
                            <tr>
                                <th className="py-3 px-4 text-left">Sr.No</th>
                                <th className="py-3 px-4 text-left">Purchase ID</th>
                                <th className="py-3 px-4 text-left">Item Name</th>
                                <th className="py-3 px-4 text-left">Quantity</th>
                                <th className="py-3 px-4 text-left">Purchase Date</th>
                                <th className="py-3 px-4 text-left">Vendor Name</th>
                                <th className="py-3 px-4 text-left">Total Cost</th>
                                <th className="py-3 px-4 text-left">Payment Mode</th>
                                <th className="py-3 px-4 text-center">Invoice Upload</th>
                                <th className="py-3 px-4 text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {purchases.length === 0 ? (
                                <tr>
                                    <td colSpan={10} className="py-8 text-center text-gray-500">
                                        {loading ? 'Loading...' : 'No purchase records found'}
                                    </td>
                                </tr>
                            ) : (
                                purchases.map((purchase, index) => (
                                    <tr key={purchase.id} className="hover:bg-gray-50">
                                        <td className="py-3 px-4 text-sm font-medium">{index + 1}.</td>
                                        <td className="py-3 px-4 text-sm">{purchase.purchase_id}</td>
                                        <td className="py-3 px-4 text-sm font-medium">{purchase.item_name}</td>
                                        <td className="py-3 px-4 text-sm">{purchase.quantity}</td>
                                        <td className="py-3 px-4 text-sm">{new Date(purchase.purchase_date).toLocaleDateString()}</td>
                                        <td className="py-3 px-4 text-sm">{purchase.vendor_name}</td>
                                        <td className="py-3 px-4 text-sm">{purchase.total_cost}</td>
                                        <td className="py-3 px-4 text-sm">{purchase.payment_mode}</td>
                                        <td className="py-3 px-4 text-center">
                                            <button
                                                onClick={() => handleInvoiceDownload(purchase.invoice_path)}
                                                className="text-gray-600 hover:text-blue-600"
                                            >
                                                <Upload size={18} />
                                            </button>
                                        </td>
                                        <td className="py-3 px-4 text-center">
                                            <div className="flex justify-center gap-2">
                                                <button className="text-gray-600 hover:text-blue-600">
                                                    <Edit size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(purchase.id)}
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
