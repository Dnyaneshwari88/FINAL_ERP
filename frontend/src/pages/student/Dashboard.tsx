import React, { useState, useEffect } from 'react';
import { Search, Download } from 'lucide-react';
import { getNotices, getStudentProfile, Notice } from '@/services/hostelService';
import { authService } from '@/services/authService';
import { toast } from 'sonner';

interface DashboardProps {
  onEditProfile: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onEditProfile }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [notices, setNotices] = useState<Notice[]>([]);
  const [student, setStudent] = useState<any>(null);
  
  // Use current user from auth service
  // Use current user email from auth service for reliable linking
  const user = authService.getCurrentUser();
  const currentStudentId = user?.id || user?.email || '';

  useEffect(() => {
    fetchNotices();
    if (currentStudentId) {
      fetchProfile();
    }
  }, [currentStudentId]);

  const fetchNotices = async () => {
    try {
      const data = await getNotices();
      setNotices(data);
    } catch (error) {
      console.error('Failed to fetch notices', error);
      toast.error('Failed to load notices');
    }
  };

  const fetchProfile = async () => {
    try {
      const data = await getStudentProfile(currentStudentId);
      setStudent(data);
    } catch (error) {
      console.error('Failed to fetch profile', error);
    }
  };

  const handleDownload = (filename: string) => {
    if (!filename) {
      toast.error("No attachment found");
      return;
    }
    const name = filename.split(/[/\\]/).pop();
    window.open(`http://localhost:3001/api/notices/download/${name}`, '_blank');
  };

  const filteredNotices = notices.filter(notice =>
    notice.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-3 sm:p-4 md:p-6">
      <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold mb-4 md:mb-8 tracking-tight text-gray-900 drop-shadow-sm">Welcome, {student?.name || 'Student'} !!</h1>

      {/* Profile Card */}
      <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 md:p-8 border border-gray-100 flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-10 hover:shadow-xl transition-all duration-300 mb-4 md:mb-6">
        <div className="relative group w-32 h-32 sm:w-40 sm:h-40 md:w-44 md:h-44 flex-shrink-0">
          <div className="w-full h-full bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl flex items-center justify-center overflow-hidden border-2 border-dashed border-gray-200 group-hover:border-blue-300 transition-colors shadow-inner">
            {student?.profile_picture ? (
              <img src={`http://localhost:3001${student.profile_picture}`} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <svg className="w-20 h-20 text-blue-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            )}
          </div>
          <div className="absolute -bottom-2 -right-2 bg-blue-600 w-10 h-10 rounded-full border-4 border-white flex items-center justify-center shadow-md">
            <span className="text-white text-xs font-bold leading-none uppercase">ID</span>
          </div>
        </div>

        <div className="flex-1 flex flex-col gap-6 w-full text-center md:text-left">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-12">
            <div className="flex flex-col gap-1">
              <span className="text-xs uppercase tracking-wider text-gray-500 font-bold">Full Name</span>
              <span className="text-lg font-semibold text-gray-800">{student?.name || '-'}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs uppercase tracking-wider text-gray-500 font-bold">PRN No / Roll No</span>
              <span className="text-lg font-mono text-gray-800 tracking-tight">{student?.student_id || '-'}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs uppercase tracking-wider text-gray-500 font-bold">Room Details</span>
              <span className="text-lg font-semibold text-indigo-600">
                {student?.room_no ? `Room ${student.room_no} (${student.hostel_name || 'Assigned'})` : 'Not Yet Allocated'}
              </span>
            </div>
            <div className="flex flex-col gap-1">
               <span className="text-xs uppercase tracking-wider text-gray-500 font-bold">Admission Status</span>
               {student?.status ? (
                 <div className="flex items-center gap-2 mt-1 justify-center md:justify-start">
                   <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest shadow-sm ${
                     student.status === 'Approved' || student.status === 'Allocated'
                       ? 'bg-emerald-100 text-emerald-800'
                       : student.status === 'Rejected'
                       ? 'bg-rose-100 text-rose-800'
                       : 'bg-amber-100 text-amber-800'
                   }`}>
                     {student.status === 'Allocated' ? 'Approved' : student.status}
                   </span>
                   {student.status !== 'Approved' && student.status !== 'Allocated' && (
                     <span className="text-xs text-blue-600 font-bold hover:underline cursor-pointer" onClick={() => window.location.href='/student/application'}>
                       (Edit Details)
                     </span>
                   )}
                 </div>
               ) : (
                 <span className="text-lg font-semibold text-gray-800">Enrolled Student</span>
               )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap gap-3 mt-2 justify-center md:justify-start">
            <button
              onClick={onEditProfile}
              className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white px-6 sm:px-8 py-3 rounded-xl font-bold transition-all duration-200 shadow-md hover:shadow-lg transform active:scale-95 flex items-center justify-center gap-2 min-h-[44px]"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Edit Profile
            </button>

            {student?.status && student.status !== 'Approved' && (
               <button
                 onClick={() => window.location.href='/student/application'}
                 className="w-full sm:w-auto bg-white border-2 border-amber-400 hover:bg-amber-50 text-amber-700 px-6 sm:px-8 py-3 rounded-xl font-bold transition-all duration-200 min-h-[44px]"
               >
                 View Application
               </button>
            )}
          </div>
        </div>
      </div>


      {/* Notices Section */}
      <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6">Notices</h2>
        <div className="mb-4 sm:mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
            />
          </div>
        </div>
        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <div className="inline-block min-w-full align-middle px-4 sm:px-0">
            <table className="w-full">
              <thead>
                <tr className="bg-blue-50 text-gray-700 uppercase text-xs sm:text-sm">
                  <th className="text-left py-3 sm:py-4 px-3 sm:px-6 font-semibold whitespace-nowrap">SR NO</th>
                  <th className="text-left py-3 sm:py-4 px-3 sm:px-6 font-semibold whitespace-nowrap">DATE</th>
                  <th className="text-left py-3 sm:py-4 px-3 sm:px-6 font-semibold">DESCRIPTION</th>
                  <th className="text-left py-3 sm:py-4 px-3 sm:px-6 font-semibold whitespace-nowrap">DOWNLOAD</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {filteredNotices.length === 0 ? (
                  <tr className="border-t border-gray-200">
                    <td colSpan={4} className="text-center py-8 sm:py-12 text-gray-500 text-sm">
                      No notices available
                    </td>
                  </tr>
                ) : (
                  filteredNotices.map((notice, index) => (
                    <tr key={notice.id} className="border-t border-gray-200 hover:bg-gray-50">
                      <td className="py-3 sm:py-4 px-3 sm:px-6 text-gray-600 text-sm sm:text-base">{index + 1}</td>
                      <td className="py-3 sm:py-4 px-3 sm:px-6 text-gray-600 text-sm sm:text-base whitespace-nowrap">
                        {notice.date ? new Date(notice.date).toLocaleDateString() : '-'}
                      </td>
                      <td className="py-3 sm:py-4 px-3 sm:px-6 text-gray-800 text-sm sm:text-base">{notice.title}</td>
                      <td className="py-3 sm:py-4 px-3 sm:px-6">
                        {notice.file_path && (
                          <button
                            onClick={() => handleDownload(notice.file_path)}
                            className="flex items-center text-blue-600 hover:text-blue-800 text-sm sm:text-base whitespace-nowrap"
                          >
                            <Download className="w-4 h-4 sm:w-5 sm:h-5 mr-1" />
                            Download
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
