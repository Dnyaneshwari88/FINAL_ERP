import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { getAllHostels, Hostel } from '@/services/hostelService';

export default function AddAllocation() {
    const navigate = useNavigate();
    const [hostels, setHostels] = useState<Hostel[]>([]);

    useEffect(() => {
        getAllHostels().then((data) => {
            if (Array.isArray(data)) setHostels(data);
        }).catch(() => {});
    }, []);

    // Form State
    const [formData, setFormData] = useState({
        allocationId: '',
        hostelName: '',
        roomNo: '',
        studentName: '',
        issueDate: '',
        quantity: '',
        studentContact: '',
        emailId: '',
        issuedBy: '',
        issuedItems: '',
        remarks: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log('Form Submitted:', formData);
        // Logic to save data would go here
        navigate('/admin/inventory/allocation');
    };

    return (
        <div className="max-w-5xl font-sans">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-6">
                <button
                    onClick={() => navigate('/admin/inventory/allocation')}
                    className="hover:text-blue-600 transition-colors"
                >
                    Inventory
                </button>
                <span>/</span>
                <button
                    onClick={() => navigate('/admin/inventory/allocation')}
                    className="hover:text-blue-600 transition-colors"
                >
                    Allocation Details
                </button>
                <span>/</span>
                <span className="text-gray-900 font-medium">Add New Allocation</span>
            </div>

            {/* Page Title */}
            <h1 className="text-2xl font-semibold text-gray-700 mb-8">
                Add New Allocation Record
            </h1>

            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-6">

                    {/* Allocation ID */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Allocation ID</label>
                        <input
                            type="text"
                            name="allocationId"
                            value={formData.allocationId}
                            onChange={handleChange}
                            className="w-full px-4 py-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    {/* Hostel Name */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Hostel Name</label>
                        <div className="relative">
                            <select
                                name="hostelName"
                                value={formData.hostelName}
                                onChange={handleChange}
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

                    {/* Room No */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Room No</label>
                        <input
                            type="text"
                            name="roomNo"
                            value={formData.roomNo}
                            onChange={handleChange}
                            className="w-full px-4 py-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    {/* Student Name */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Student Name</label>
                        <input
                            type="text"
                            name="studentName"
                            value={formData.studentName}
                            onChange={handleChange}
                            className="w-full px-4 py-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    {/* Issue Date */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Issue Date</label>
                        <input
                            type="date"
                            name="issueDate"
                            placeholder="dd/mm/yyyy"
                            value={formData.issueDate}
                            onChange={handleChange}
                            className="w-full px-4 py-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-600"
                        />
                    </div>

                    {/* Quantity */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Quantity</label>
                        <input
                            type="text"
                            name="quantity"
                            placeholder="Enter Quantity"
                            value={formData.quantity}
                            onChange={handleChange}
                            className="w-full px-4 py-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    {/* Student Contact */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Student Contact</label>
                        <input
                            type="text"
                            name="studentContact"
                            placeholder="+91- 99XXXXXXXX"
                            value={formData.studentContact}
                            onChange={handleChange}
                            className="w-full px-4 py-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    {/* Email Id */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Email Id</label>
                        <input
                            type="email"
                            name="emailId"
                            value={formData.emailId}
                            onChange={handleChange}
                            className="w-full px-4 py-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    {/* Empty div for grid alignment if needed, or just let it flow */}
                    <div className="hidden md:block"></div>

                    {/* Issued By */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Issued By</label>
                        <input
                            type="text"
                            name="issuedBy"
                            value={formData.issuedBy}
                            onChange={handleChange}
                            className="w-full px-4 py-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    {/* Issued Items */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Issued Items</label>
                        <div className="relative">
                            <select
                                name="issuedItems"
                                value={formData.issuedItems}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-md border border-gray-300 appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-600"
                            >
                                <option value="">Select</option>
                                <option value="bedsheet">Bedsheet</option>
                                <option value="pillow">Pillow</option>
                                <option value="bucket">Bucket</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={18} />
                        </div>
                    </div>

                    {/* Empty div for grid alignment */}
                    <div className="hidden md:block"></div>

                    {/* Remarks */}
                    <div className="md:col-span-3 flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Remarks</label>
                        <textarea
                            name="remarks"
                            rows={4}
                            placeholder="Enter any remarks"
                            value={formData.remarks}
                            onChange={handleChange}
                            className="w-full px-4 py-3 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                        ></textarea>
                    </div>

                </div>

                {/* Buttons */}
                <div className="mt-10 flex items-center gap-4">
                    <button
                        type="submit"
                        className="px-6 py-2.5 rounded-md bg-[#4F46E5] text-white font-medium hover:bg-indigo-600 transition-colors shadow-sm"
                    >
                        Save
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate('/admin/inventory/allocation')}
                        className="px-6 py-2.5 rounded-md bg-red-500 text-white font-medium hover:bg-red-600 transition-colors"
                    >
                        Cancel
                    </button>
                </div>

            </form>
        </div>
    );
}
