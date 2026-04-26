
import React, { useState, useEffect } from 'react';
import { Plus, List } from 'lucide-react';
import AddComplaint from './AddComplaint';
import api from '@/lib/api';
import { toast } from 'sonner';

interface Complaint {
  srNo: number;
  applyDate: string;
  complaintId: string;
  type: string;
  subject: string;
  status: string;
  remark: string;
}

const ComplaintApplicationPage = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [showForm, setShowForm] = useState(false);

  const fetchComplaints = async () => {
    try {
      const response = await api.get('/complaints/get-all');
      if (response.data.payload) {
        const data = response.data.payload;
        const mappedData = data.map((item: any, index: number) => ({
          srNo: index + 1,
          applyDate: new Date(item.apply_date).toLocaleDateString('en-GB'), // Format: DD/MM/YYYY
          complaintId: `C${item.complaint_id}`,
          type: item.complaint_type,
          subject: item.subject,
          status: item.status,
          remark: '' // No remark field in DB yet
        }));
        setComplaints(mappedData);
      }
    } catch (error) {
      console.error("Failed to fetch complaints:", error);
      toast.error("Failed to fetch complaints");
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleAddComplaint = () => setShowForm(true);

  const handleCancel = () => setShowForm(false);

  const handleSubmit = async (data: any) => {
    try {
      // Prepare payload
      // data has: roomNo, applyDate, studentName, complaintType, subject, description, attachment
      // attachment is ignored for backend for now as per plan

      const payload = {
        roomNo: data.roomNo,
        applyDate: data.applyDate, // Assuming string dd/mm/yyyy or whatever user typed. DB expects YYYY-MM-DD usually.
        // If user typed dd/mm/yyyy, we might need to convert.
        // Let's rely on user typing or use current date if not valid? behavior is undefined.
        // Ideally frontend should use type="date".
        // But let's send as is. If DB fails, we'll know.
        // Actually, if input is text placeholder="dd/mm/yyyy", user might type anything.
        // Let's try to convert if possible or just send.
        studentName: data.studentName,
        complaintType: data.complaintType,
        subject: data.subject,
        description: data.description,
        attachment: data.attachment ? data.attachment.name : ''
      };

      // Simple date conversion if needed. valid SQL date is 'YYYY-MM-DD'.
      // If data.applyDate is 'dd/mm/yyyy'
      if (payload.applyDate && payload.applyDate.includes('/')) {
        const parts = payload.applyDate.split('/');
        if (parts.length === 3) {
          // assuming dd/mm/yyyy -> yyyy-mm-dd
          payload.applyDate = `${parts[2]}-${parts[1]}-${parts[0]}`;
        }
      }

      const response = await api.post('/complaints/create', payload);
      // Backend create returns { status: 200, message: "...", payload: "..." }
      if (response.status === 200 || response.data.status === 200) {
        toast.success("Complaint submitted successfully");
        setShowForm(false);
        fetchComplaints();
      }
    } catch (error) {
      console.error("Failed to create complaint:", error);
      toast.error("Failed to create complaint");
    }
  };

  if (showForm) {
    return (
      <AddComplaint
        onCancel={handleCancel}
        onSubmit={handleSubmit}
      />
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl md:text-3xl font-serif bold mb-4 md:mb-6">Complaint Application</h1>

      {/* Add Complaint Button */}
      <button
        onClick={handleAddComplaint}
        className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-md flex items-center gap-2 mb-6 transition-colors"
      >
        <Plus className="w-4 h-4" />
        Add Complaint
      </button>

      {/* Complaint Status Section */}
      <div className="bg-white rounded-lg shadow-sm p-4 md:p-6">
        <div className="flex items-center gap-2 mb-4 md:mb-6">
          <List className="w-5 h-5 text-gray-700" />
          <h2 className="text-lg md:text-xl font-semibold">Complaint Status</h2>
        </div>

        <div className="overflow-x-auto -mx-4 md:mx-0">
          <div className="inline-block min-w-full align-middle px-4 md:px-0">
            <table className="w-full">
              <thead>
                <tr className="bg-blue-50 text-gray-700 uppercase text-xs md:text-sm">
                  <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">SR.NO</th>
                  <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">APPLY DATE</th>
                  <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">COMPLAINT ID</th>
                  <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">TYPE</th>
                  <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">SUBJECT</th>
                  <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">STATUS</th>
                  <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">REMARK</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {complaints.length > 0 ? (
                  complaints.map((complaint, index) => (
                    <tr key={index} className="border-t border-gray-200">
                      <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base">
                        {complaint.srNo}
                      </td>
                      <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base whitespace-nowrap">
                        {complaint.applyDate}
                      </td>
                      <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base">
                        {complaint.complaintId}
                      </td>
                      <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base">
                        {complaint.type}
                      </td>
                      <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base">
                        {complaint.subject}
                      </td>
                      <td className="py-3 md:py-4 px-3 md:px-6 text-sm md:text-base">
                        <span className={`inline-flex items-center gap-1 ${complaint.status === 'Resolved'
                          ? 'text-green-600'
                          : 'text-gray-900'
                          }`}>
                          {complaint.status === 'Resolved' && (
                            <span className="w-2 h-2 bg-green-600 rounded-full"></span>
                          )}
                          {complaint.status}
                        </span>
                      </td>
                      <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base">
                        {complaint.remark}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr className="border-t border-gray-200">
                    <td colSpan={7} className="text-center py-8 md:py-12 text-gray-500 text-sm md:text-base">
                      No complaints available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComplaintApplicationPage;
