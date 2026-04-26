import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import api from '@/services/api';
import { toast } from 'sonner';
import { getAllHostels, Hostel } from '@/services/hostelService';

export default function AddPurchaseRecord() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [hostels, setHostels] = useState<Hostel[]>([]);

    useEffect(() => {
        getAllHostels().then((data) => {
            if (Array.isArray(data)) setHostels(data);
        }).catch(() => {});
    }, []);

    const [formData, setFormData] = useState({
        purchase_id: '',
        hostel_id: '',
        item_name: '',
        quantity: '',
        purchase_date: '',
        vendor_name: '',
        total_cost: '',
        payment_mode: '',
        remarks: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const data = new FormData();
            Object.entries(formData).forEach(([key, value]) => {
                data.append(key, value);
            });

            if (file) {
                data.append('invoice', file);
            }

            const response = await api.post('/purchase', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (response.data.success) {
                toast.success('Purchase record added successfully');
                navigate('/admin/inventory/purchase');
            }
        } catch (error: any) {
            console.error('Error adding purchase record:', error);
            toast.error(error.response?.data?.message || 'Failed to add purchase record');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 font-sans max-w-5xl mx-auto">
            <div className="flex items-center gap-4 mb-6">
                <button onClick={() => navigate('/admin/inventory/purchase')} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                    <ArrowLeft size={24} className="text-gray-600" />
                </button>
                <h1 className="text-2xl font-bold text-gray-800">Add New Purchase Record</h1>
            </div>

            <div className="bg-white rounded-lg shadow-sm border p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Purchase ID */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Purchase ID</label>
                            <input
                                type="text"
                                name="purchase_id"
                                value={formData.purchase_id}
                                onChange={handleChange}
                                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="Enter Purchase ID"
                                required
                            />
                        </div>

                        {/* Hostel Name */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Hostel Name</label>
                            <select
                                name="hostel_id"
                                value={formData.hostel_id}
                                onChange={handleChange}
                                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                                required
                            >
                                <option value="">Select</option>
                                {hostels.map((h) => (
                                    <option key={h.id} value={String(h.id)}>{h.name}</option>
                                ))}
                            </select>
                        </div>

                        {/* Item Name */}
                        <div className="col-span-2 space-y-2">
                            <label className="text-sm font-medium text-gray-700">Item Name</label>
                            <input
                                type="text"
                                name="item_name"
                                value={formData.item_name}
                                onChange={handleChange}
                                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder=""
                                required
                            />
                        </div>

                        {/* Quantity */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Quantity</label>
                            <input
                                type="number"
                                name="quantity"
                                value={formData.quantity}
                                onChange={handleChange}
                                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="Enter Quantity"
                                required
                            />
                        </div>

                        {/* Purchase Date */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Purchase Date</label>
                            <input
                                type="date"
                                name="purchase_date"
                                value={formData.purchase_date}
                                onChange={handleChange}
                                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="dd/mm/yyyy"
                                required
                            />
                        </div>

                        {/* Vendor Name */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Vendor name</label>
                            <input
                                type="text"
                                name="vendor_name"
                                value={formData.vendor_name}
                                onChange={handleChange}
                                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="Enter vendor name"
                                required
                            />
                        </div>

                        {/* Total Cost */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Total cost</label>
                            <input
                                type="number"
                                name="total_cost"
                                value={formData.total_cost}
                                onChange={handleChange}
                                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder=""
                                required
                            />
                        </div>

                        {/* Payment Mode */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Payment Mode</label>
                            <input
                                type="text"
                                name="payment_mode"
                                value={formData.payment_mode}
                                onChange={handleChange}
                                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder=""
                                required
                            />
                        </div>

                        {/* Invoice Upload */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Invoice Upload</label>
                            <div className="flex items-center gap-4">
                                <input
                                    type="file"
                                    onChange={handleFileChange}
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                />
                            </div>
                        </div>

                        {/* Remarks */}
                        <div className="col-span-2 space-y-2">
                            <label className="text-sm font-medium text-gray-700">Remarks</label>
                            <textarea
                                name="remarks"
                                value={formData.remarks}
                                onChange={handleChange}
                                rows={4}
                                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                                placeholder="Enter any remarks"
                            />
                        </div>
                    </div>

                    <div className="flex justify-start gap-4 pt-4">
                        <button
                            type="button"
                            onClick={() => navigate('/admin/inventory/purchase')}
                            className="px-6 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors flex items-center gap-2"
                        >
                            {loading && <Loader2 size={18} className="animate-spin" />}
                            Save
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
