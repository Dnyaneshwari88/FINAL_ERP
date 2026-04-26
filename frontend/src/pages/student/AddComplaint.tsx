import React, { useState, useEffect } from 'react';
import { getAllHostels, Hostel } from '@/services/hostelService';

interface AddComplaintProps {
  onCancel: () => void;
  onSubmit: (data: {
    roomNo: string;
    applyDate: string;
    studentName: string;
    complaintType: string;
    subject: string;
    description: string;
    attachment: File | null;
  }) => void;
}

const AddComplaint: React.FC<AddComplaintProps> = ({ onCancel, onSubmit }) => {
  const [formData, setFormData] = useState({
    roomNo: '',
    applyDate: '',
    studentName: '',
    hostelName: '',
    complaintType: '',
    subject: '',
    description: '',
    attachment: null as File | null
  });
  const [hostels, setHostels] = useState<Hostel[]>([]);

  useEffect(() => {
    getAllHostels().then((data) => {
      if (Array.isArray(data)) setHostels(data);
    }).catch(() => {});
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({ ...prev, attachment: e.target.files![0] }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleCancelClick = () => {
    onCancel();
  };

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-0">
      <h1 className="text-2xl md:text-3xl font-semibold mb-6">Add New Complaint</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-gray-700 mb-2">Room No.</label>
            <input name="roomNo" value={formData.roomNo} onChange={handleInputChange} className="w-full border border-gray-300 rounded-md px-4 py-2" />
          </div>
          <div>
            <label className="block text-gray-700 mb-2">Apply Date</label>
            <input name="applyDate" value={formData.applyDate} onChange={handleInputChange} placeholder="dd/mm/yyyy" className="w-full border border-gray-300 rounded-md px-4 py-2" />
          </div>
        </div>

        <div>
          <label className="block text-gray-700 mb-2">Student name</label>
          <input name="studentName" value={formData.studentName} onChange={handleInputChange} className="w-full border border-gray-300 rounded-md px-4 py-2" />
        </div>

        <div>
          <label className="block text-gray-700 mb-2">Hostel Name</label>
          <select name="hostelName" value={formData.hostelName} onChange={handleInputChange} className="w-full border border-gray-300 rounded-md px-4 py-2 text-gray-700">
            <option value="">Select Hostel</option>
            {hostels.map((h) => (
              <option key={h.id} value={h.name}>{h.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-gray-700 mb-2">Complaint Type</label>
          <select name="complaintType" value={formData.complaintType} onChange={handleInputChange} className="w-full border border-gray-300 rounded-md px-4 py-2 text-gray-700">
            <option value="">Select type</option>
            <option value="Plumbing">Plumbing</option>
            <option value="Electricity">Electricity</option>
            <option value="Furniture">Furniture</option>
            <option value="Cleaning">Cleaning</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-gray-700 mb-2">Subject</label>
          <input name="subject" value={formData.subject} onChange={handleInputChange} placeholder="Enter complaint subject" className="w-full border border-gray-300 rounded-md px-4 py-2" />
        </div>

        <div>
          <label className="block text-gray-700 mb-2">Description</label>
          <textarea name="description" value={formData.description} onChange={handleInputChange} rows={3} className="w-full border border-gray-300 rounded-md px-4 py-2 resize-none" />
        </div>

        <div>
          <label className="block text-gray-700 mb-2">Upload Attachment</label>
          <div className="flex items-center gap-4">
            <label className="border border-gray-300 rounded-md px-4 py-2 cursor-pointer">
              Choose File
              <input type="file" onChange={handleFileChange} className="hidden" />
            </label>
            <span className="text-gray-500 text-sm">{formData.attachment ? formData.attachment.name : 'No file Chosen'}</span>
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md">Submit</button>
          <button type="button" onClick={handleCancelClick} className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-md">Cancel</button>

        </div>
      </form>
    </div>
  );
};

export default AddComplaint;
