
import { useState, useEffect } from 'react';
import { Search, Download, Filter, ChevronDown, ChevronRight, Trash2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import api from '@/lib/api';
import { toast } from 'sonner';
import { usePDF } from "react-to-pdf";
import { getAllHostels, Hostel } from '@/services/hostelService';

// Data Type
interface Complaint {
  id: number;
  roomNo: string;
  date: string;
  type: string;
  description: string;
  status: 'Resolved' | 'In Progress' | 'Pending' | 'Rejected';
  studentName: string;
  hostelName?: string;
}

export default function Complaints() {
  const [searchTerm, setSearchTerm] = useState('');
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    resolved: 0,
    inProgress: 0
  });
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);
  const [currentView, setCurrentView] = useState<'list' | 'detail'>('list');
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedHostel, setSelectedHostel] = useState<string>("");
  const [hostels, setHostels] = useState<Hostel[]>([]);

  const { toPDF, targetRef } = usePDF({ filename: 'complaints_report.pdf' });

  const filteredComplaints = complaints.filter(c => {
    const matchesSearch = c.roomNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.type.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesHostel = selectedHostel && selectedHostel !== "all" 
      ? c.hostelName === selectedHostel 
      : true;

    return matchesSearch && matchesHostel;
  });

  const renderTable = () => (
    <table className="w-full">
      <thead>
        <tr className="bg-purple-50 border-b border-purple-200">
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">SR NO</th>
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">ROOM NO</th>
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">DATE</th>
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">TYPE</th>
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">DESCRIPTION</th>
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">STATUS</th>
        </tr>
      </thead>
      <tbody>
        {filteredComplaints.length > 0 ? (
          filteredComplaints.map((complaint, index) => (
            <tr
              key={complaint.id}
              onClick={(e) => {
                // Don't navigate if clicking on status dropdown
                if (!(e.target as HTMLElement).closest('.status-dropdown')) {
                  setSelectedComplaint(complaint);
                  setCurrentView('detail');
                }
              }}
              className="border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <td className="px-4 py-3 text-sm text-gray-600 text-left">{index + 1}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{complaint.roomNo}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{complaint.date}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{complaint.type}</td>
              <td className="px-4 py-3 text-sm text-gray-600 col-span-2 max-w-xs truncate" title={complaint.description}>{complaint.description}</td>
              <td className="px-4 py-3 text-sm text-gray-600">
                <div className="relative status-dropdown">
                  <button
                    onClick={() => setOpenDropdownId(openDropdownId === complaint.id ? null : complaint.id)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer hover:opacity-80 transition-opacity ${complaint.status === 'Resolved' ? 'bg-green-100 text-green-700' :
                        complaint.status === 'In Progress' ? 'bg-blue-100 text-blue-700' :
                          'bg-yellow-100 text-yellow-700'
                      }`}
                  >
                    {complaint.status}
                    <ChevronDown size={14} />
                  </button>

                  {openDropdownId === complaint.id && (
                    <div className="absolute z-10 mt-1 w-36 bg-white border border-gray-200 rounded-lg shadow-lg">
                      {['Pending', 'In Progress', 'Resolved'].map((status) => (
                        <button
                          key={status}
                          onClick={() => handleStatusChange(complaint.id, status)}
                          className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg ${complaint.status === status ? 'bg-gray-100 font-medium' : ''
                            }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan={6} className="text-center py-8 text-gray-500">No complaints found</td>
          </tr>
        )}
      </tbody>
    </table>
  );

  const fetchComplaints = async () => {
    try {
      const response = await api.get('/complaints/get-all');
      if (response.data.payload) {
        const data = response.data.payload;
        const mappedData = data.map((item: any) => ({
          id: item.complaint_id,
          roomNo: item.room_no,
          date: new Date(item.apply_date).toLocaleDateString('en-GB'),
          type: item.complaint_type,
          description: item.description,
          status: item.status,
          studentName: item.student_name,
          hostelName: item.hostel_name || "Hostel 1" // Mocking for now, adjust when backend sends it
        }));
        setComplaints(mappedData);
        updateStats(mappedData);
      }
    } catch (error) {
      console.error("Failed to fetch complaints:", error);
      toast.error("Failed to fetch complaints");
    }
  };

  const updateStats = (complaintsList: Complaint[]) => {
    setStats({
      total: complaintsList.length,
      resolved: complaintsList.filter((c: Complaint) => c.status === 'Resolved').length,
      inProgress: complaintsList.filter((c: Complaint) => c.status === 'In Progress').length
    });
  };

  const handleStatusChange = async (complaintId: number, newStatus: string) => {
    try {
      const response = await api.put(`/complaints/${complaintId}/status`, { status: newStatus });

      if (response.data.status === 200) {
        // Update local state
        const updatedComplaints = complaints.map(c =>
          c.id === complaintId ? { ...c, status: newStatus as Complaint['status'] } : c
        );
        setComplaints(updatedComplaints);
        updateStats(updatedComplaints);
        setOpenDropdownId(null);
        toast.success('Status updated successfully');
      }
    } catch (error) {
      console.error("Failed to update status:", error);
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async () => {
    if (selectedComplaint) {
      try {
        const response = await api.delete(`/complaints/${selectedComplaint.id}`);
        if (response.data.status === 200) {
          const updatedComplaints = complaints.filter((c) => c.id !== selectedComplaint.id);
          setComplaints(updatedComplaints);
          updateStats(updatedComplaints);
          setShowDeleteDialog(false);
          setSelectedComplaint(null);
          setCurrentView('list');
          toast.success('Complaint deleted successfully');
        }
      } catch (error) {
        console.error("Failed to delete complaint:", error);
        toast.error("Failed to delete complaint");
      }
    }
  };

  useEffect(() => {
    fetchComplaints();
    getAllHostels().then((data) => {
      if (Array.isArray(data)) setHostels(data);
    }).catch(() => {});
  }, []);

  // Breadcrumb Component
  const Breadcrumb = () => (
    <div className="flex items-center gap-2 text-sm text-gray-600 mb-6">
      <div className="flex items-center gap-2">
        <button
          onClick={() => setCurrentView('list')}
          className={`hover:text-blue-600 transition-colors ${currentView === 'list' ? 'text-gray-900 font-medium cursor-default' : 'cursor-pointer'}`}
        >
          Complaints
        </button>
      </div>

      {currentView === 'detail' && selectedComplaint && (
        <>
          <ChevronRight size={16} />
          <span className="text-gray-900 font-medium">Complaint #{selectedComplaint.id}</span>
        </>
      )}
    </div>
  );

  return (
    <div className="font-sans text-gray-800 space-y-4 sm:space-y-6">
      {currentView !== 'list' && <Breadcrumb />}

      {currentView === 'list' ? (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-700">Complaints</h1>
            <div className="w-full sm:w-48">
              <Select value={selectedHostel} onValueChange={setSelectedHostel}>
                <SelectTrigger className="w-full bg-white border-2 border-gray-300 text-gray-700 font-medium rounded-lg shadow-sm">
                  <SelectValue placeholder="Hostel name" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Hostels</SelectItem>
                  {hostels.map((h) => (
                    <SelectItem key={h.id} value={h.name}>{h.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Stats Cards Section */}
          <div className="bg-gray-100/50 p-4 sm:p-6 rounded-xl border border-gray-200">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-8">

              {/* Total Complaints */}
              <div className="flex flex-col items-center">
                <h3 className="text-lg font-medium text-gray-700 mb-3">Total Complaints</h3>
                <div className="bg-white border border-gray-300 rounded-md px-8 py-2 text-xl font-bold shadow-sm min-w-[120px] text-center">
                  {stats.total}
                </div>
              </div>

              {/* Resolved */}
              <div className="flex flex-col items-center">
                <h3 className="text-lg font-medium text-gray-700 mb-3">Resolved</h3>
                <div className="bg-white border border-gray-300 rounded-md px-8 py-2 text-xl font-bold shadow-sm min-w-[120px] text-center">
                  {stats.resolved}
                </div>
              </div>

              {/* In Progress */}
              <div className="flex flex-col items-center">
                <h3 className="text-lg font-medium text-gray-700 mb-3">In Progress</h3>
                <div className="bg-white border border-gray-300 rounded-md px-8 py-2 text-xl font-bold shadow-sm min-w-[120px] text-center">
                  {stats.inProgress}
                </div>
              </div>

            </div>
          </div>

          {/* Main Content Container matching Expenditure */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">

            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <span className="text-lg font-semibold">≡</span>
                <h3 className="text-lg font-semibold">List of Complaints</h3>
              </div>
            </div>

            {/* Search and Tool Bar */}
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 relative">
                <Input
                  placeholder="Search complaints..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
              </div>

              {/* Filter Button */}
              <Button className="bg-[#5D73E8] hover:bg-[#4b5fd1] text-white px-4 py-2 rounded-lg flex items-center gap-2">
                <Filter size={18} />
              </Button>

              <Button onClick={() => toPDF()} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                <Download size={18} /> Download
              </Button>
            </div>

            {/* Main UI Table */}
            <div className="overflow-x-auto">
              {renderTable()}
            </div>

            {/* Hidden PDF Export Container */}
            <div className="absolute left-[-9999px] top-[-9999px]">
              <div ref={targetRef} className="bg-white p-8 w-[1024px]">
                <div className="mb-6 text-center border-b pb-4">
                  <h2 className="text-2xl font-bold text-gray-800">
                    Complaints Report - {selectedHostel && selectedHostel !== 'all' ? selectedHostel : 'All Hostels'}
                  </h2>
                  <p className="text-gray-500 mt-2 font-medium">Generated on: {new Date().toLocaleDateString()}</p>
                </div>
                {renderTable()}
              </div>
            </div>
          </div>
        </>
      ) : (
        <ComplaintDetail
          complaint={selectedComplaint!}
          onBack={() => setCurrentView('list')}
          onDelete={() => setShowDeleteDialog(true)}
        />
      )}

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Complaint</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this complaint? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 justify-end mt-4">
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              No
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Yes, Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ComplaintDetail({ complaint, onBack: _, onDelete }: { complaint: Complaint; onBack: () => void; onDelete: () => void }) {
  return (
    <div className="max-w-3xl">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-start mb-6">
          <h3 className="text-lg font-semibold">Complaint Details</h3>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              className="text-red-500 hover:bg-red-50 hover:text-red-600"
              onClick={onDelete}
            >
              <Trash2 size={20} />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="text-sm text-gray-500 block mb-1">Complaint ID</label>
            <p className="text-gray-900 font-medium">{complaint.id}</p>
          </div>

          <div>
            <label className="text-sm text-gray-500 block mb-1">Date</label>
            <p className="text-gray-900 font-medium">{complaint.date}</p>
          </div>

          <div>
            <label className="text-sm text-gray-500 block mb-1">Student Name</label>
            <p className="text-gray-900 font-medium">{complaint.studentName}</p>
          </div>

          <div>
            <label className="text-sm text-gray-500 block mb-1">Room No</label>
            <p className="text-gray-900 font-medium">{complaint.roomNo}</p>
          </div>

          <div>
            <label className="text-sm text-gray-500 block mb-1">Type</label>
            <p className="text-gray-900 font-medium">{complaint.type}</p>
          </div>

          <div>
            <label className="text-sm text-gray-500 block mb-1">Status</label>
            <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${complaint.status === 'Resolved' ? 'bg-green-100 text-green-700' :
                complaint.status === 'In Progress' ? 'bg-blue-100 text-blue-700' :
                  'bg-yellow-100 text-yellow-700'
              }`}>
              {complaint.status}
            </span>
          </div>

          <div className="md:col-span-2">
            <label className="text-sm text-gray-500 block mb-1">Description</label>
            <p className="text-gray-900 font-medium">{complaint.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}