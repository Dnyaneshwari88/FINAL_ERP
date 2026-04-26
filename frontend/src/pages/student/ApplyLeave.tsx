import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllHostels, Hostel } from '@/services/hostelService';

interface ApplyLeaveProps {
  onCancel: () => void;
  onSubmit: (data: Record<string, any>) => void;
}

const ApplyLeave: React.FC<ApplyLeaveProps> = ({ onCancel, onSubmit }) => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    studentId: '',
    studentName: '',
    studentContact: '',
    emailId: '',
    hostelName: '',
    roomNo: '',
    bedNo: '',
    fromDate: '',
    toDate: '',
    noOfDays: '',
    guardianName: '',
    guardianContact: '',
    fatherContact: '',
    reasonForLeave: '',
    addressDuringLeave: ''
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    navigate('/student/leave');
  };

  const handleCancel = () => {
    onCancel();
    navigate('/student/leave');
  };

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-0">
      <div className="mb-4 text-sm text-gray-600">
        <button type="button" onClick={() => navigate('/student/leave')} className="hover:underline">Leave</button>
        <span className="mx-2">/</span>
        <span className="text-gray-900 font-medium">New Leave</span>
      </div>

      <h1 className="text-2xl md:text-3xl font-semibold mb-6">Leave Application</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div>
            <label className="block text-gray-700 text-sm mb-2">Student ID</label>
            <input name="studentId" value={formData.studentId} onChange={handleInputChange} className="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
          </div>

          <div>
            <label className="block text-gray-700 text-sm mb-2">Student Name</label>
            <input name="studentName" value={formData.studentName} onChange={handleInputChange} className="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
          </div>

          <div>
            <label className="block text-gray-700 text-sm mb-2">Student Contact</label>
            <input name="studentContact" value={formData.studentContact} onChange={handleInputChange} placeholder="+91- 99XXXXXXXX" className="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
          </div>

          <div>
            <label className="block text-gray-700 text-sm mb-2">Email ID</label>
            <input name="emailId" value={formData.emailId} onChange={handleInputChange} className="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
          </div>

          <div>
            <label className="block text-gray-700 text-sm mb-2">Room No</label>
            <input name="roomNo" value={formData.roomNo} onChange={handleInputChange} className="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
          </div>

          <div>
            <label className="block text-gray-700 text-sm mb-2">Bed No</label>
            <input name="bedNo" value={formData.bedNo} onChange={handleInputChange} placeholder="Eg. B-3" className="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
          </div>

          <div>
            <label className="block text-gray-700 text-sm mb-2">Hostel Name</label>
            <select name="hostelName" value={formData.hostelName} onChange={handleInputChange} className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-gray-700">
              <option value="">Select Hostel</option>
              {hostels.map((h) => (
                <option key={h.id} value={h.name}>{h.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-gray-700 text-sm mb-2">From Date</label>
            <input name="fromDate" value={formData.fromDate} onChange={handleInputChange} placeholder="dd/mm/yyyy" className="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
          </div>

          <div>
            <label className="block text-gray-700 text-sm mb-2">To Date</label>
            <input name="toDate" value={formData.toDate} onChange={handleInputChange} placeholder="dd/mm/yyyy" className="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
          </div>

          <div>
            <label className="block text-gray-700 text-sm mb-2">No of Days</label>
            <input name="noOfDays" value={formData.noOfDays} onChange={handleInputChange} placeholder="Enter Days" className="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
          </div>

          <div>
            <label className="block text-gray-700 text-sm mb-2">Guardian Name</label>
            <input name="guardianName" value={formData.guardianName} onChange={handleInputChange} placeholder="Guardian name" className="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
          </div>

          <div>
            <label className="block text-gray-700 text-sm mb-2">Guardian Contact</label>
            <input name="guardianContact" value={formData.guardianContact} onChange={handleInputChange} placeholder="+91- 99XXXXXXXX" className="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
          </div>

          <div>
            <label className="block text-gray-700 text-sm mb-2">Father Contact</label>
            <input name="fatherContact" value={formData.fatherContact} onChange={handleInputChange} placeholder="+91- 99XXXXXXXX" className="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-gray-700 text-sm mb-2">Reason for Leave</label>
          <textarea name="reasonForLeave" value={formData.reasonForLeave} onChange={handleInputChange} placeholder="Enter Reason" rows={3} className="w-full border border-gray-300 rounded px-3 py-2 text-sm resize-none" />
        </div>

        <div className="mb-6">
          <label className="block text-gray-700 text-sm mb-2">Address During Leave</label>
          <textarea name="addressDuringLeave" value={formData.addressDuringLeave} onChange={handleInputChange} rows={3} className="w-full border border-gray-300 rounded px-3 py-2 text-sm resize-none" />
        </div>

        <div className="flex gap-3">
          
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded text-sm">Apply for Leave</button>
          <button type="button" onClick={handleCancel} className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded text-sm">Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default ApplyLeave;
