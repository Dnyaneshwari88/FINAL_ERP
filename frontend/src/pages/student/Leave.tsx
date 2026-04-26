import React, { useState, useEffect } from 'react';
import { Plus, List } from 'lucide-react';
import ApplyLeave from './ApplyLeave';
import { getStudentLeaves, applyLeave, Leave } from '@/services/hostelService';
import { toast } from 'sonner';

const LeaveApplicationPage = () => {
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [showForm, setShowForm] = useState(false);
  // Hardcoded student ID for now - ideally this comes from auth context
  const currentStudentId = 'BI15';

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      const data = await getStudentLeaves(currentStudentId);
      setLeaves(data);
    } catch (error) {
      console.error('Failed to fetch leaves', error);
      toast.error('Failed to load leave history');
    }
  };

  const handleApplyForLeave = () => setShowForm(true);
  const handleCancel = () => setShowForm(false);

  const formatDateForDB = (dateString: string) => {
    if (!dateString) return '';
    // Check if date is in DD/MM/YYYY format
    if (dateString.includes('/')) {
      const [day, month, year] = dateString.split('/');
      return `${year}-${month}-${day}`;
    }
    return dateString;
  };

  const handleCreateLeave = async (data: Record<string, any>) => {
    try {
      const payload = {
        student_id: currentStudentId,
        from_date: formatDateForDB(data.fromDate || data.from),
        to_date: formatDateForDB(data.toDate || data.to),
        reason: data.reasonForLeave || data.reason
      };

      await applyLeave(payload);
      toast.success('Leave application submitted successfully');
      setShowForm(false);
      fetchLeaves(); // Refresh list
    } catch (error) {
      console.error('Error applying for leave:', error);
      toast.error('Failed to submit leave application');
    }
  };

  if (showForm) {
    return <ApplyLeave onCancel={handleCancel} onSubmit={handleCreateLeave} />;
  }

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl md:text-3xl font-serif bold mb-4 md:mb-6">Leave Application</h1>

      {/* Apply for Leave Button */}
      <button
        onClick={handleApplyForLeave}
        className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-md flex items-center gap-2 mb-6 transition-colors"
      >
        <Plus className="w-4 h-4" />
        Apply for Leave
      </button>

      {/* Leave Status Section */}
      <div className="bg-white rounded-lg shadow-sm p-4 md:p-6">
        <div className="flex items-center gap-2 mb-4 md:mb-6">
          <List className="w-5 h-5 text-gray-700" />
          <h2 className="text-lg md:text-xl font-semibold">Leave Status</h2>
        </div>

        <div className="overflow-x-auto -mx-4 md:mx-0">
          <div className="inline-block min-w-full align-middle px-4 md:px-0">
            <table className="w-full">
              <thead>
                <tr className="bg-blue-50 text-gray-700 uppercase text-xs md:text-sm">
                  <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">SR.NO</th>
                  <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">APPLY DATE</th>
                  <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">LEAVE ID</th>
                  <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">FROM</th>
                  <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">TO</th>
                  <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">REASON</th>
                  <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">STATUS</th>
                  <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">APPROVED BY</th>
                  <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">REMARK</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {leaves.length > 0 ? (
                  leaves.map((leave, index) => (
                    <tr key={index} className="border-t border-gray-200">
                      <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base">
                        {index + 1}.
                      </td>
                      <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base whitespace-nowrap">
                        {leave.apply_date ? new Date(leave.apply_date).toLocaleDateString() : '-'}
                      </td>
                      <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base">
                        {leave.leave_id}
                      </td>
                      <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base whitespace-nowrap">
                        {leave.from_date ? new Date(leave.from_date).toLocaleDateString() : '-'}
                      </td>
                      <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base whitespace-nowrap">
                        {leave.to_date ? new Date(leave.to_date).toLocaleDateString() : '-'}
                      </td>
                      <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base">
                        {leave.reason}
                      </td>
                      <td className="py-3 md:py-4 px-3 md:px-6 text-sm md:text-base">
                        <span className={`inline-flex items-center gap-1 ${leave.status === 'Approved'
                          ? 'text-green-600'
                          : 'text-gray-900'
                          }`}>
                          {leave.status === 'Approved' && (
                            <span className="w-2 h-2 bg-green-600 rounded-full"></span>
                          )}
                          {leave.status}
                        </span>
                      </td>
                      <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base">
                        {leave.approved_by}
                      </td>
                      <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base">
                        {leave.remark}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr className="border-t border-gray-200">
                    <td colSpan={9} className="text-center py-8 md:py-12 text-gray-500 text-sm md:text-base">
                      No leave applications available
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

export default LeaveApplicationPage;
