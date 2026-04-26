import { useState, useEffect } from 'react';
import { Building2 } from 'lucide-react';
import api from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getAllHostels } from '@/services/hostelService';

export default function Admission() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState<any | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [genderFilter, setGenderFilter] = useState<'all' | 'male' | 'female'>('all');

  // Allocation state
  const [hostels, setHostels] = useState<any[]>([]);
  const [allocateDialogOpen, setAllocateDialogOpen] = useState(false);
  const [appToAllocate, setAppToAllocate] = useState<any | null>(null);
  const [selectedHostelId, setSelectedHostelId] = useState<string>('');
  const [allocating, setAllocating] = useState(false);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await api.get('/applications');
      if (response.data.success) {
        setApplications(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch applications:', error);
      toast.error('Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  };

  const fetchHostels = async () => {
    try {
      const data = await getAllHostels();
      if (Array.isArray(data)) {
        setHostels(data);
      }
    } catch (error) {
      console.error('Failed to fetch hostels:', error);
    }
  };

  const openAllocateDialog = (app: any) => {
    setAppToAllocate(app);
    setSelectedHostelId('');
    setAllocateDialogOpen(true);
  };

  const handleAllocate = async () => {
    if (!selectedHostelId) {
      toast.error('Please select a hostel first');
      return;
    }
    try {
      setAllocating(true);
      const response = await api.post(`/applications/${appToAllocate.id}/allocate`, { hostelId: selectedHostelId });
      
      if (response.data.success) {
        toast.success(response.data.message);
        setAllocateDialogOpen(false);
        // Refresh apps to show updated status
        fetchApplications();
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Failed to allocate hostel';
      toast.error(msg);
    } finally {
      setAllocating(false);
    }
  };

  useEffect(() => {
    fetchApplications();
    fetchHostels();
  }, []);

  const updateStatus = async (id: string, newStatus: string) => {
    try {
      const response = await api.put(`/applications/${id}/status`, { status: newStatus });
      if (response.data.success) {
        toast.success(response.data.message);
        
        // Refresh full applications list to ensure room counts are synchronized
        fetchApplications();

        // Update selected app status if it's currently open in dialog
        if (selectedApp && selectedApp.id === id) {
          setSelectedApp({ ...selectedApp, status: newStatus });
        }
      }
    } catch (error) {
      console.error('Failed to update status:', error);
      toast.error('Failed to update application status');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this application? This action cannot be undone.')) {
      return;
    }
    try {
      const response = await api.delete(`/applications/${id}`);
      if (response.data.success) {
        toast.success('Application deleted successfully');
        setDialogOpen(false);
        fetchApplications();
      }
    } catch (error) {
      console.error('Failed to delete application:', error);
      toast.error('Failed to delete application');
    }
  };

  const openDetails = (app: any) => {
    setSelectedApp(app);
    setDialogOpen(true);
  };

  // Helper to parse JSON strings from DB safely
  const safeParseJSON = (str: any) => {
    if (!str) return {};
    if (typeof str === 'object') return str;
    try {
      return JSON.parse(str);
    } catch (e) {
      return {};
    }
  };

  const nonRejectedApplications = applications.filter(app => app.status !== 'Rejected');

  const filteredApplications = nonRejectedApplications.filter(app => {
    if (genderFilter === 'all') return true;
    const g = app.gender?.toLowerCase() || '';
    if (genderFilter === 'male') return g === 'male' || g === 'boy';
    if (genderFilter === 'female') return g === 'female' || g === 'girl';
    return false;
  });

  return (
    <div className="p-3 sm:p-4 md:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6">

      {!loading && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6 mb-4 sm:mb-8 mt-2">
          <div
            onClick={() => setGenderFilter('all')}
            className={`px-4 sm:px-6 py-5 sm:py-8 rounded-xl border shadow-sm flex justify-between items-center cursor-pointer transition-all ${genderFilter === 'all' ? 'border-blue-500 bg-blue-50/40 shadow-md' : 'border-gray-200 bg-white hover:border-blue-200'}`}
          >
            <span className="text-gray-700 text-base sm:text-lg font-medium">All Applications</span>
            <span className="text-blue-600 font-bold text-3xl sm:text-4xl">{nonRejectedApplications.length}</span>
          </div>

          <div
            onClick={() => setGenderFilter('male')}
            className={`px-4 sm:px-6 py-5 sm:py-8 rounded-xl border shadow-sm flex justify-between items-center cursor-pointer transition-all ${genderFilter === 'male' ? 'border-blue-500 bg-blue-50/40 shadow-md' : 'border-gray-200 bg-white hover:border-blue-200'}`}
          >
             <span className="text-gray-700 text-base sm:text-lg font-medium">Boys Applications</span>
             <span className="text-blue-600 font-bold text-3xl sm:text-4xl">
              {nonRejectedApplications.filter(app => {
                const g = app.gender?.toLowerCase() || '';
                return g === 'male' || g === 'boy';
              }).length}
            </span>
          </div>
          
          <div
            onClick={() => setGenderFilter('female')}
            className={`px-4 sm:px-6 py-5 sm:py-8 rounded-xl border shadow-sm flex justify-between items-center cursor-pointer transition-all ${genderFilter === 'female' ? 'border-blue-500 bg-blue-50/40 shadow-md' : 'border-gray-200 bg-white hover:border-blue-200'}`}
          >
             <span className="text-gray-700 text-base sm:text-lg font-medium">Girls Applications</span>
             <span className="text-blue-600 font-bold text-3xl sm:text-4xl">
              {nonRejectedApplications.filter(app => {
                const g = app.gender?.toLowerCase() || '';
                return g === 'female' || g === 'girl';
              }).length}
            </span>
          </div>
        </div>
      )}

      <div className="bg-white mt-4">

        {loading ? (
          <div className="text-center py-8 text-gray-500">Loading applications...</div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-gray-100">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#e4e4e7] text-gray-800 text-[13px] uppercase tracking-wider font-bold border-b border-gray-200">
                <tr>
                  <th className="py-4 px-5 whitespace-nowrap">PRN NO</th>
                  <th className="py-4 px-5 whitespace-nowrap">NAME</th>
                  <th className="py-4 px-5 whitespace-nowrap">COURSE & YEAR</th>
                  <th className="py-4 px-5 whitespace-nowrap">DATE APPLIED</th>
                  <th className="py-4 px-5 whitespace-nowrap">STATUS</th>
                  <th className="py-4 px-5 whitespace-nowrap">ALLOCATION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredApplications.length > 0 ? (
                  filteredApplications.map((app) => (
                    <tr 
                      key={app.id} 
                      className="hover:bg-gray-50/50 cursor-pointer transition-colors"
                      onClick={() => openDetails(app)}
                    >
                      <td className="py-4 px-5 text-sm text-gray-800">{app.prn_no}</td>
                      <td className="py-4 px-5 text-sm text-gray-800">{app.student_name}</td>
                      <td className="py-4 px-5 text-sm text-gray-800">{app.course} ({app.year})</td>
                      <td className="py-4 px-5 text-sm text-gray-800">
                        {new Date(app.created_at).toLocaleDateString('en-GB')}
                      </td>
                      <td className="py-4 px-5 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          app.status === 'Approved' ? 'bg-green-100 text-green-800' : 
                          app.status === 'Allocated' ? 'bg-blue-100 text-blue-800' :
                          app.status === 'Rejected' ? 'bg-red-100 text-red-800' : 
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {app.status}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-sm" onClick={(e) => e.stopPropagation()}>
                        {app.status === 'Approved' ? (
                          <Button
                            size="sm"
                            className="bg-blue-600 hover:bg-blue-700 text-white shadow-none h-8 flex items-center gap-1"
                            onClick={() => openAllocateDialog(app)}
                          >
                            <Building2 className="w-3.5 h-3.5" /> Allocate
                          </Button>
                        ) : app.status === 'Allocated' ? (
                          <div className="flex flex-col">
                            <span className="font-semibold text-blue-700">{app.room_number}</span>
                            <span className="text-[10px] text-gray-400 uppercase">Floor {app.floor}</span>
                          </div>
                        ) : (
                          <span className="text-gray-300 text-xs">—</span>
                        )}
                      </td>
                    </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-gray-500">
                        No applications submitted yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
          </div>
        )}
      </div>

      {/* ── DETAILS DIALOG ── */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold flex items-center justify-between">
              Application Details
              {selectedApp && (
                 <span className={`px-3 py-1 rounded-full text-sm font-medium ${selectedApp.status === 'Approved' ? 'bg-green-100 text-green-800' : selectedApp.status === 'Rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                   {selectedApp.status}
                 </span>
              )}
            </DialogTitle>
          </DialogHeader>

          {selectedApp && (
            <div className="space-y-6 mt-4">
              {/* Student Details */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <h3 className="text-lg font-semibold border-b pb-2 mb-4">Student Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div><p className="text-sm text-gray-500 font-medium">Name</p><p className="font-semibold">{selectedApp.student_name}</p></div>
                  <div><p className="text-sm text-gray-500 font-medium">PRN No</p><p className="font-semibold">{selectedApp.prn_no}</p></div>
                  <div><p className="text-sm text-gray-500 font-medium">Course & Year</p><p className="font-semibold">{selectedApp.course} - {selectedApp.year}</p></div>
                  <div><p className="text-sm text-gray-500 font-medium">Date of Birth</p><p className="font-semibold">{new Date(selectedApp.date_of_birth).toLocaleDateString()}</p></div>
                  <div><p className="text-sm text-gray-500 font-medium">Gender</p><p className="font-semibold capitalize">{selectedApp.gender || 'N/A'}</p></div>
                  <div><p className="text-sm text-gray-500 font-medium">Blood Group</p><p className="font-semibold text-red-600">{selectedApp.blood_group}</p></div>
                  <div className="col-span-full"><p className="text-sm text-gray-500 font-medium">Medical History</p><p className="font-medium bg-white p-2 rounded text-gray-700 mt-1 shadow-sm">{selectedApp.medical_history || 'None provided.'}</p></div>
                </div>
              </div>

              {/* Parents / Guardians */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                 <h3 className="text-lg font-semibold border-b pb-2 mb-4">Family & Guardians</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><p className="text-sm text-gray-500 font-medium">Father's Name & Occupation</p><p className="font-semibold">{selectedApp.fathers_name} ({selectedApp.fathers_occupation})</p></div>
                    <div><p className="text-sm text-gray-500 font-medium">Mother's Name & Occupation</p><p className="font-semibold">{selectedApp.mothers_name} ({selectedApp.mothers_occupation})</p></div>
                    {selectedApp.local_guardian && <div><p className="text-sm text-gray-500 font-medium">Local Guardian (Relation)</p><p className="font-semibold">{selectedApp.local_guardian} ({selectedApp.guardian_relation})</p></div>}
                 </div>
              </div>

              {/* Contact Data */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                 <h3 className="text-lg font-semibold border-b pb-2 mb-4">Contact Info & AADHAR</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div>
                      <p className="font-semibold text-blue-800">Student</p>
                      <p className="text-sm mt-1 border-t pt-1"><span className="text-gray-500">Email:</span> {selectedApp.candidate_email}</p>
                      <p className="text-sm"><span className="text-gray-500">Aadhar:</span> {selectedApp.student_aadhar}</p>
                      <p className="text-sm"><span className="text-gray-500">Aadhar Mob:</span> {selectedApp.student_aadhar_mobile}</p>
                      <p className="text-sm"><span className="text-gray-500">Alt Mob:</span> {selectedApp.alternate_mobile_candidate || '-'}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-blue-800">Parent</p>
                      <p className="text-sm mt-1 border-t pt-1"><span className="text-gray-500">Email:</span> {selectedApp.parent_email}</p>
                      <p className="text-sm"><span className="text-gray-500">Aadhar:</span> {selectedApp.parent_aadhar}</p>
                      <p className="text-sm"><span className="text-gray-500">Aadhar Mob:</span> {selectedApp.parent_aadhar_mobile}</p>
                      <p className="text-sm"><span className="text-gray-500">Alt Mob:</span> {selectedApp.alternate_mobile_parent || '-'}</p>
                    </div>
                    {selectedApp.guardian_aadhar && (
                      <div>
                        <p className="font-semibold text-blue-800">Guardian</p>
                        <p className="text-sm mt-1 border-t pt-1"><span className="text-gray-500">Aadhar:</span> {selectedApp.guardian_aadhar}</p>
                        <p className="text-sm"><span className="text-gray-500">Aadhar Mob:</span> {selectedApp.guardian_aadhar_mobile}</p>
                      </div>
                    )}
                 </div>
              </div>

              {/* Addresses */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                 <h3 className="text-lg font-semibold border-b pb-2 mb-4">Addresses</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500 font-medium">Permanent Address</p>
                      {(() => {
                        const addr = safeParseJSON(selectedApp.permanent_address);
                        return <p className="font-semibold mt-1">{addr.cityVillage}, Tehsil {addr.tehsil}, {addr.district}, {addr.state} - {addr.pin}</p>;
                      })()}
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 font-medium">Communication Address</p>
                      {(() => {
                        const addr = safeParseJSON(selectedApp.communication_address);
                        return <p className="font-semibold mt-1">{addr.cityVillage}, Tehsil {addr.tehsil}, {addr.district}, {addr.state} - {addr.pin}</p>;
                      })()}
                    </div>
                 </div>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 mt-6 border-t pt-4">
             <Button variant="outline" onClick={() => setDialogOpen(false)}>Close</Button>
             
             {selectedApp && (
               <Button 
                 variant="ghost"
                 className="text-red-600 hover:text-red-700 hover:bg-red-50"
                 onClick={() => handleDelete(selectedApp.id)}
               >
                 Delete Application
               </Button>
             )}

             {selectedApp && selectedApp.status !== 'Approved' && selectedApp.status !== 'Allocated' && (
              <Button 
                className="bg-green-600 hover:bg-green-700 text-white"
                onClick={() => updateStatus(selectedApp.id, 'Approved')}
              >
                Approve Admission
              </Button>
             )}
             
             {selectedApp && selectedApp.status !== 'Rejected' && (
              <Button 
                className="bg-red-600 hover:bg-red-700 text-white"
                onClick={() => updateStatus(selectedApp.id, 'Rejected')}
              >
                Reject Admission
              </Button>
             )}
          </div>
        </DialogContent>
      </Dialog>

      {/* ── ALLOCATE HOSTEL DIALOG ── */}
      <Dialog open={allocateDialogOpen} onOpenChange={setAllocateDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Building2 className="w-5 h-5 text-blue-600" />
              Allocate Hostel
            </DialogTitle>
          </DialogHeader>

          {appToAllocate && (
            <div className="space-y-5 mt-2">
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                <p className="text-sm text-gray-500">Student</p>
                <p className="font-semibold text-gray-800 text-lg">{appToAllocate.student_name}</p>
                <p className="text-sm text-gray-500 mt-1">PRN: <span className="font-medium text-gray-700">{appToAllocate.prn_no}</span> &nbsp;|&nbsp; {appToAllocate.course} ({appToAllocate.year})</p>
                <p className="text-sm text-gray-500 capitalize">Gender: <span className="font-medium text-gray-700">{appToAllocate.gender}</span></p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Select Hostel</label>
                <Select value={selectedHostelId} onValueChange={setSelectedHostelId}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="-- Choose a hostel --" />
                  </SelectTrigger>
                  <SelectContent>
                    {hostels.length === 0 ? (
                      <SelectItem value="none" disabled>No hostels available</SelectItem>
                    ) : (
                      hostels.map(h => (
                        <SelectItem key={h.id} value={String(h.id)}>{h.name}</SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t">
                <Button variant="outline" onClick={() => setAllocateDialogOpen(false)}>Cancel</Button>
                <Button
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={handleAllocate}
                  disabled={allocating || !selectedHostelId}
                >
                  {allocating ? 'Allocating...' : 'Confirm Allocation'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
