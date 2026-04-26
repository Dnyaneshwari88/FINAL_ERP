import { useState, useEffect } from 'react';
import { Search, Download, ChevronRight, Pencil, Trash2, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

import api from '@/services/api';
import AddAudit from './AddAudit';
import { getAllHostels, Hostel } from '@/services/hostelService';
import { usePDF } from "react-to-pdf";

interface AuditRecord {
  id: string;
  student_id: string;
  student_name: string;
  room_no: string;
  violation_type: string;
  description: string;
  date_of_incident: string;
  action_taken: string;
  remarks: string;
  hostel_id: string;
  evidence_url?: string;
}

export default function Audit() {
  const [data, setData] = useState<AuditRecord[]>([]);
  const [currentView, setCurrentView] = useState<'list' | 'detail' | 'add'>('list');
  const [selectedItem, setSelectedItem] = useState<AuditRecord | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const fetchAuditRecords = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/audit');
      if (response.data.success) {
        setData(response.data.payload);
      }
    } catch (error) {
      console.error('Error fetching audit records:', error);
      toast.error('Failed to fetch audit records');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (currentView === 'list') {
      fetchAuditRecords();
    }
  }, [currentView]);

  const handleDelete = async () => {
    if (selectedItem) {
      try {
        const response = await api.delete(`/audit/${selectedItem.id}`);
        if (response.data.success) {
          toast.success('Audit record deleted successfully');
          setData(data.filter((item) => item.id !== selectedItem.id));
          setShowDeleteDialog(false);
          setSelectedItem(null);
          setCurrentView('list');
        }
      } catch (error) {
        console.error('Error deleting audit record:', error);
        toast.error('Failed to delete audit record');
      }
    }
  };

  // Breadcrumb Component
  const AuditBreadcrumb = () => (
    <div className="flex items-center gap-2 text-sm text-gray-600 mb-6">
      <div className="flex items-center gap-2">
        <button
          onClick={() => setCurrentView('list')}
          className={`hover:text-blue-600 transition-colors ${currentView === 'list' ? 'text-gray-900 font-medium cursor-default' : 'cursor-pointer'}`}
        >
          Audit
        </button>
      </div>

      {currentView === 'detail' && selectedItem && (
        <>
          <ChevronRight size={16} />
          <span className="text-gray-900 font-medium">Record #{selectedItem.id}</span>
        </>
      )}

      {currentView === 'add' && (
        <>
          <ChevronRight size={16} />
          <span className="text-gray-900 font-medium">Add Record</span>
        </>
      )}
    </div>
  );

  return (
    <div className="font-sans p-2">
      {currentView !== 'list' && <AuditBreadcrumb />}

      {currentView === 'list' ? (
        <AuditList
          data={data}
          isLoading={isLoading}
          onViewDetail={(item) => {
            setSelectedItem(item);
            setCurrentView('detail');
          }}
          onAdd={() => setCurrentView('add')}
        />
      ) : currentView === 'add' ? (
        <AddAudit />
      ) : (
        selectedItem && (
          <AuditDetail
            item={selectedItem}
            onBack={() => setCurrentView('list')}
            onDelete={() => setShowDeleteDialog(true)}
          />
        )
      )}

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Record</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this audit record? This action cannot be undone.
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

// Sub-components

function AuditList({ data, isLoading, onViewDetail, onAdd }: { data: AuditRecord[]; isLoading: boolean; onViewDetail: (item: AuditRecord) => void; onAdd: () => void }) {
  const [search, setSearch] = useState("");
  const [selectedHostel, setSelectedHostel] = useState<string>("");
  const [hostels, setHostels] = useState<Hostel[]>([]);

  useEffect(() => {
    getAllHostels().then((data) => {
      if (Array.isArray(data)) setHostels(data);
    }).catch(() => {});
  }, []);

  const filteredData = data.filter((item) => {
    const matchesSearch =
      item.student_name.toLowerCase().includes(search.toLowerCase()) ||
      item.student_id.toLowerCase().includes(search.toLowerCase());

    const matchesHostel = selectedHostel && selectedHostel !== "all" ? item.hostel_id === selectedHostel : true;

    return matchesSearch && matchesHostel;
  });

  const { toPDF, targetRef } = usePDF({ filename: 'audit_records.pdf' });

  const renderTable = () => (
    <table className="w-full">
      <thead>
        <tr className="bg-purple-50 border-b border-purple-200">
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">SR NO</th>
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">STUDENT ID</th>
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">STUDENT NAME</th>
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">ROOM NO</th>
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">VIOLATION TYPE</th>
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">DESCRIPTION</th>
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">DATE</th>
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">ACTION TAKEN</th>

        </tr>
      </thead>
      <tbody>
        {isLoading ? (
          <tr>
            <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
              Loading...
            </td>
          </tr>
        ) : filteredData.length === 0 ? (
          <tr>
            <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
              No records found
            </td>
          </tr>
        ) : (
          filteredData.map((item, index) => (
            <tr
              key={item.id}
              onClick={() => onViewDetail(item)}
              className="border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <td className="px-4 py-3 text-sm text-gray-600">{index + 1}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{item.student_id}</td>
              <td className="px-4 py-3 text-sm text-gray-600 font-medium">{item.student_name}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{item.room_no}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{item.violation_type}</td>
              <td className="px-4 py-3 text-sm text-gray-600 truncate max-w-xs">{item.description}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{new Date(item.date_of_incident).toLocaleDateString()}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{item.action_taken}</td>

            </tr>
          ))
        )}
      </tbody>
    </table>
  );

  return (
    <div className="space-y-6">
      {/* Hostel Dropdown */}
      <div className="w-48">
        <Select value={selectedHostel} onValueChange={setSelectedHostel}>
          <SelectTrigger className="w-full bg-white border border-gray-300 text-gray-700 font-medium rounded-lg shadow-sm">
            <SelectValue placeholder="Hostel name" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Hostels</SelectItem>
            {hostels.map((h) => (
              <SelectItem key={h.id} value={String(h.id)}>{h.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <h1 className="text-2xl font-bold text-gray-700">Audit Records</h1>

      {/* Main Content Container */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 sm:p-6">
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold">≡</span>
            <h3 className="text-base sm:text-lg font-semibold">List of Students</h3>
          </div>
        </div>

        {/* Search and Actions */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-4">
          <div className="flex-1 relative">
            <Input
              placeholder="Search by student..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
          </div>

          <Button
            onClick={onAdd}
            className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors flex items-center gap-2"
          >
            Add <span className="text-xl">+</span>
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
                Audit Report - {selectedHostel && selectedHostel !== 'all' ? selectedHostel : 'All Hostels'}
              </h2>
              <p className="text-gray-500 mt-2 font-medium">Generated on: {new Date().toLocaleDateString()}</p>
            </div>
            {renderTable()}
          </div>
        </div>
      </div>
    </div>
  );
}

function AuditDetail({ item, onBack, onDelete }: { item: AuditRecord; onBack: () => void; onDelete: () => void }) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-start mb-6">
        <h3 className="text-lg font-semibold">Record Details</h3>
        <div className="flex gap-2">
          <Button
            className="bg-purple-500 hover:bg-purple-600 text-white flex items-center gap-2"
            onClick={() => console.log("Edit clicked")}
          >
            Edit <Pencil size={16} />
          </Button>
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
          <label className="text-sm text-gray-500 block mb-1">ID</label>
          <p className="text-gray-900 font-medium">{item.id}</p>
        </div>

        <div>
          <label className="text-sm text-gray-500 block mb-1">Hostel Name</label>
          <p className="text-gray-900 font-medium">{item.hostel_id}</p>
        </div>

        <div>
          <label className="text-sm text-gray-500 block mb-1">Student ID</label>
          <p className="text-gray-900 font-medium">{item.student_id}</p>
        </div>

        <div>
          <label className="text-sm text-gray-500 block mb-1">Student Name</label>
          <p className="text-gray-900 font-medium">{item.student_name}</p>
        </div>

        <div>
          <label className="text-sm text-gray-500 block mb-1">Room No</label>
          <p className="text-gray-900 font-medium">{item.room_no}</p>
        </div>

        <div>
          <label className="text-sm text-gray-500 block mb-1">Violation Type</label>
          <p className="text-gray-900 font-medium">{item.violation_type}</p>
        </div>

        <div>
          <label className="text-sm text-gray-500 block mb-1">Date of Incident</label>
          <p className="text-gray-900 font-medium">{new Date(item.date_of_incident).toLocaleDateString()}</p>
        </div>

        <div>
          <label className="text-sm text-gray-500 block mb-1">Action Taken</label>
          <p className="text-gray-900 font-medium">{item.action_taken}</p>
        </div>

        <div className="md:col-span-2">
          <label className="text-sm text-gray-500 block mb-1">Description</label>
          <p className="text-gray-900 font-medium">{item.description}</p>
        </div>



        {item.evidence_url && (
          <div className="md:col-span-2">
            <label className="text-sm text-gray-500 block mb-1">Evidence</label>
            <a
              href={`${import.meta.env.VITE_API_URL}${item.evidence_url}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              View Evidence
            </a>
          </div>
        )}
      </div>
    </div>
  );
}