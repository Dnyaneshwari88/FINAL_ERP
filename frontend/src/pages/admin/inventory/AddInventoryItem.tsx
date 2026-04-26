import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import api from '@/services/api';
import { toast } from 'sonner';
import { getAllHostels, Hostel } from '@/services/hostelService';

export default function AddInventoryItem() {
    const navigate = useNavigate();
    const location = useLocation();
    const { item, isEdit } = (location.state as any) || {};
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [hostels, setHostels] = useState<Hostel[]>([]);

    useEffect(() => {
        getAllHostels().then((data) => {
            if (Array.isArray(data)) setHostels(data);
        }).catch(() => {});
    }, []);

    // Form State
    const [formData, setFormData] = useState({
        itemId: '',
        hostelName: '',
        itemName: '',
        quantity: '',
        category: '',
        purchaseDate: '',
        condition: 'New',
        remark: ''
    });

    // Pre-fill form if editing
    useEffect(() => {
        if (isEdit && item) {
            setFormData({
                itemId: item.id || '',
                hostelName: item.hostel_id || '',
                itemName: item.item_name || '',
                quantity: item.quantity?.toString() || '',
                category: item.category || '',
                purchaseDate: item.purchase_date ? new Date(item.purchase_date).toISOString().split('T')[0] : '',
                condition: item.item_condition || 'New',
                remark: item.remarks || ''
            });
        }
    }, [isEdit, item]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        const payload = {
            hostel_id: formData.hostelName,
            item_name: formData.itemName,
            quantity: Number(formData.quantity),
            category: formData.category,
            purchase_date: formData.purchaseDate,
            item_condition: formData.condition,
            remarks: formData.remark
        };

        try {
            if (isEdit) {
                const response = await api.put(`/inventory/${item.id}`, payload);
                if (response.data.success) {
                    toast.success('Inventory item updated successfully');
                    navigate('/admin/inventory');
                }
            } else {
                const response = await api.post('/inventory', payload);
                if (response.data.success) {
                    toast.success('Inventory item added successfully');
                    navigate('/admin/inventory');
                }
            }
        } catch (error: any) {
            console.error('Error saving inventory item:', error);
            const message = error.response?.data?.message || 'Failed to save inventory item';
            toast.error(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-5xl font-sans p-6">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-6">
                <button
                    onClick={() => navigate('/admin/inventory')}
                    className="hover:text-blue-600 transition-colors"
                >
                    Inventory
                </button>
                <span>›</span>
                <span className="text-gray-900 font-medium">{isEdit ? 'Edit Record' : 'Add Record'}</span>
            </div>

            {/* Page Title */}
            <h1 className="text-2xl font-semibold text-gray-700 mb-8">
                {isEdit ? 'Edit Inventory Item' : 'Add New Inventory Item'}
            </h1>

            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-6">

                    {/* Item ID - Auto generated or Read only in Edit */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Item ID</label>
                        <input
                            type="text"
                            name="itemId"
                            value={formData.itemId}
                            readOnly
                            placeholder={isEdit ? '' : 'Auto-generated'}
                            className="w-full px-4 py-2.5 rounded-md border border-gray-300 bg-gray-50 text-gray-500 focus:outline-none"
                        />
                    </div>

                    {/* Hostel Name */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Hostel Name *</label>
                        <div className="relative">
                            <select
                                name="hostelName"
                                value={formData.hostelName}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 rounded-md border border-gray-300 appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-600"
                            >
                                <option value="">Select</option>
                                {hostels.map((h) => (
                                    <option key={h.id} value={String(h.id)}>{h.name}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={18} />
                        </div>
                    </div>

                    {/* Item Name */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Item Name *</label>
                        <input
                            type="text"
                            name="itemName"
                            value={formData.itemName}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    {/* Quantity */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Quantity *</label>
                        <input
                            type="number"
                            name="quantity"
                            value={formData.quantity}
                            onChange={handleChange}
                            required
                            min="0"
                            className="w-full px-4 py-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    {/* Category */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Category *</label>
                        <input
                            type="text"
                            name="category"
                            placeholder="Eg Bedding"
                            value={formData.category}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    {/* Purchase Date */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Purchase Date</label>
                        <div className="relative">
                            <input
                                type="date"
                                name="purchaseDate"
                                value={formData.purchaseDate}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-600"
                            />
                        </div>
                    </div>

                    {/* Condition */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Condition</label>
                        <div className="relative">
                            <select
                                name="condition"
                                value={formData.condition}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-md border border-gray-300 appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-600"
                            >
                                <option value="New">New</option>
                                <option value="Good">Good</option>
                                <option value="Fair">Fair</option>
                                <option value="Poor">Poor</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={18} />
                        </div>
                    </div>

                </div>

                {/* Remark */}
                <div className="mt-6 flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-gray-600">Remark</label>
                    <textarea
                        name="remark"
                        rows={4}
                        value={formData.remark}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                    ></textarea>
                </div>

                {/* Buttons */}
                <div className="mt-10 flex items-center gap-4">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-6 py-2.5 rounded-md bg-[#4F46E5] text-white font-medium hover:bg-indigo-600 transition-colors shadow-sm disabled:bg-gray-400"
                    >
                        {isSubmitting ? 'Saving...' : 'Save'}
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate('/admin/inventory')}
                        className="px-6 py-2.5 rounded-md bg-red-500 text-white font-medium hover:bg-red-600 transition-colors"
                    >
                        Cancel
                    </button>
                </div>

            </form>
        </div>
    );
}
