import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import api from '@/services/api';
import { getAllHostels, Hostel } from '@/services/hostelService';

export default function AddAudit() {
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [hostels, setHostels] = useState<Hostel[]>([]);

    useEffect(() => {
        getAllHostels().then((data) => {
            if (Array.isArray(data)) setHostels(data);
        }).catch(() => {});
    }, []);

    // Form State
    const [formData, setFormData] = useState({
        auditId: 'Auto-generated',
        studentName: '',
        studentId: '',
        hostelName: '',
        roomNo: '',
        guardianContact: '',
        dateOfIncident: '',
        violationType: '',
        verifiedBy: '',
        wardenContact: '',
        actionTaken: '',
        description: '',
        evidence: null as File | null,
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFormData(prev => ({ ...prev, evidence: e.target.files![0] }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            // Create FormData for file upload
            const submitData = new FormData();
            submitData.append('student_id', formData.studentId);
            submitData.append('student_name', formData.studentName);
            submitData.append('hostel_id', formData.hostelName);
            submitData.append('room_no', formData.roomNo);
            submitData.append('violation_type', formData.violationType);
            submitData.append('description', formData.description);
            submitData.append('date_of_incident', formData.dateOfIncident);
            submitData.append('action_taken', formData.actionTaken);
            submitData.append('guardian_contact', formData.guardianContact);
            submitData.append('warden_contact', formData.wardenContact);
            submitData.append('verified_by', formData.verifiedBy);
            submitData.append('remarks', '');

            // Add file if exists
            if (formData.evidence) {
                submitData.append('evidence', formData.evidence);
            }

            // Submit to backend
            const response = await api.post('/audit', submitData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (response.data.success) {
                alert('Audit record created successfully!');
                navigate('/admin/audit');
            }
        } catch (error: any) {
            console.error('Error submitting form:', error);
            alert(error.response?.data?.message || 'Failed to create audit record');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto font-sans">
            <h1 className="text-2xl font-semibold text-gray-700 mb-8">Add Disciplinary Record</h1>

            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-6">

                    {/* Audit ID */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Audit ID</label>
                        <input
                            type="text"
                            name="auditId"
                            value={formData.auditId}
                            readOnly
                            className="w-full px-4 py-2.5 rounded-md border border-gray-300 bg-gray-50 text-gray-500 focus:outline-none"
                        />
                    </div>

                    {/* Student Name */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Student Name *</label>
                        <div className="relative">
                            <input
                                type="text"
                                name="studentName"
                                placeholder="Search"
                                value={formData.studentName}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                            <span className="absolute right-3 top-3 text-gray-400">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                            </span>
                        </div>
                    </div>

                    {/* Student ID / Roll No */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Student ID / Roll No. *</label>
                        <input
                            type="text"
                            name="studentId"
                            value={formData.studentId}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
                                <option value="">Select Hostel</option>
                                {hostels.map((h) => (
                                    <option key={h.id} value={String(h.id)}>{h.name}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={18} />
                        </div>
                    </div>

                    {/* Room No */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Room No *</label>
                        <input
                            type="text"
                            name="roomNo"
                            value={formData.roomNo}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    {/* Guardian Contact */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Guardian Contact</label>
                        <input
                            type="text"
                            name="guardianContact"
                            placeholder="+91- 99XXXXXXXX"
                            value={formData.guardianContact}
                            onChange={handleChange}
                            className="w-full px-4 py-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    {/* Date of Incident */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Date of Incident *</label>
                        <div className="relative">
                            <input
                                type="date"
                                name="dateOfIncident"
                                value={formData.dateOfIncident}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-600"
                            />
                        </div>
                    </div>

                    {/* Violation Type */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Violation Type *</label>
                        <div className="relative">
                            <select
                                name="violationType"
                                value={formData.violationType}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 rounded-md border border-gray-300 appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-600"
                            >
                                <option value="">Select Violation</option>
                                <option value="Late Entry">Late Entry</option>
                                <option value="Noise">Noise</option>
                                <option value="Damage">Damage</option>
                                <option value="Misconduct">Misconduct</option>
                                <option value="Other">Other</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={18} />
                        </div>
                    </div>

                    {/* Verified By */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Verified By</label>
                        <input
                            type="text"
                            name="verifiedBy"
                            placeholder="Rector Name"
                            value={formData.verifiedBy}
                            onChange={handleChange}
                            className="w-full px-4 py-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    {/* Warden Contact */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Warden Contact</label>
                        <input
                            type="text"
                            name="wardenContact"
                            placeholder="+91- 99XXXXXXXX"
                            value={formData.wardenContact}
                            onChange={handleChange}
                            className="w-full px-4 py-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    {/* Action Taken */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Action Taken</label>
                        <div className="relative">
                            <select
                                name="actionTaken"
                                value={formData.actionTaken}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-md border border-gray-300 appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-600"
                            >
                                <option value="">Select Action</option>
                                <option value="Warning">Warning</option>
                                <option value="Fine Imposed">Fine Imposed</option>
                                <option value="Suspension">Suspension</option>
                                <option value="Informed Parents">Informed Parents</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={18} />
                        </div>
                    </div>

                    {/* Upload Evidence */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-600">Upload Evidence</label>
                        <div className="relative">
                            <input
                                type="file"
                                accept="image/*,.pdf"
                                onChange={handleFileChange}
                                className="w-full px-4 py-2 rounded-md border border-gray-300 bg-white text-gray-600 file:mr-4 file:py-0.5 file:px-2 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                            />
                        </div>
                    </div>

                </div>

                {/* Description / Remarks */}
                <div className="mt-6 flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-gray-600">Description</label>
                    <textarea
                        name="description"
                        rows={4}
                        value={formData.description}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                    ></textarea>
                </div>

                {/* Buttons */}
                <div className="mt-10 flex items-center justify-end gap-4">
                    <button
                        type="button"
                        onClick={() => navigate('/admin/audit')}
                        className="px-6 py-2.5 rounded-md bg-red-500 text-white font-medium hover:bg-red-600 transition-colors"
                        disabled={isSubmitting}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="px-6 py-2.5 rounded-md bg-[#4F46E5] text-white font-medium hover:bg-indigo-600 transition-colors shadow-sm disabled:bg-gray-400"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Submitting...' : 'Add Audit Record'}
                    </button>
                </div>

            </form>
        </div>
    );
}