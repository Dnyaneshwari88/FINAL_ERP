import { useState, useEffect } from "react";
import { Search, Download, ChevronRight, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { usePDF } from "react-to-pdf";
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
import { getAllHostels, Hostel } from "@/services/hostelService";

// Types
interface HousekeepingFeedback {
  id: number;
  student_name: string;
  hostel_name: string;
  roll_no: string;
  room_no: string;
  rating: number;
  description: string;
  attachment: string | null;
  created_at: string;
  // Mapped fields for display
  date?: string;
  time?: string;
  status?: string;
}

export default function Housekeeping() {
  const [data, setData] = useState<HousekeepingFeedback[]>([]);
  const [currentView, setCurrentView] = useState<'list' | 'detail'>('list');
  const [selectedItem, setSelectedItem] = useState<HousekeepingFeedback | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:3001/api/admin/housekeeping/get-all');
      const result = await response.json();
      if (result.status === 200) {
        // Map backend data to frontend model
        const mappedData = (Array.isArray(result.payload) ? result.payload : []).map((item: any) => {
          const createdDate = new Date(item.created_at);
          return {
            ...item,
            date: createdDate.toLocaleDateString('en-GB'),
            time: createdDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
            status: item.rating >= 4 ? 'Completed' : 'Re-clean',
          };
        });
        setData(mappedData);
      } else {
        console.error("Failed to fetch data:", result.message);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (selectedItem) {
      try {
        const response = await fetch(`http://localhost:3001/api/admin/housekeeping/delete/${selectedItem.id}`, {
          method: 'DELETE',
        });
        const result = await response.json();
        if (result.status === 200) {
          setData(data.filter((item) => item.id !== selectedItem.id));
          setShowDeleteDialog(false);
          setSelectedItem(null);
          setCurrentView('list');
        } else {
          console.error("Failed to delete:", result.message);
          alert("Failed to delete record: " + result.message);
        }
      } catch (error) {
        console.error("Error deleting record:", error);
        alert("Error deleting record");
      }
    }
  };

  // Breadcrumb Component
  const Breadcrumb = () => (
    <div className="flex items-center gap-2 text-sm text-gray-600 mb-6">
      <div className="flex items-center gap-2">
        <button
          onClick={() => setCurrentView('list')}
          className={`hover:text-blue-600 transition-colors ${currentView === 'list' ? 'text-gray-900 font-medium cursor-default' : 'cursor-pointer'}`}
        >
          Housekeeping Records
        </button>
      </div>

      {currentView === 'detail' && selectedItem && (
        <>
          <ChevronRight size={16} />
          <span className="text-gray-900 font-medium">Record #{selectedItem.id}</span>
        </>
      )}
    </div>
  );

  return (
    <div className="font-sans">
      {/* Show breadcrumb when not in list view */}
      {currentView !== 'list' && <Breadcrumb />}

      {currentView === 'list' && (
        <HousekeepingList
          data={data}
          loading={loading}
          onViewDetail={(item) => {
            setSelectedItem(item);
            setCurrentView('detail');
          }}
        />
      )}

      {currentView === 'detail' && selectedItem && (
        <HousekeepingDetail
          item={selectedItem}
          onBack={() => setCurrentView('list')}
          onDelete={() => setShowDeleteDialog(true)}
        />
      )}

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Housekeeping Record</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this housekeeping feedback record? This action cannot be undone.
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

function HousekeepingList({ data, loading, onViewDetail }: { data: HousekeepingFeedback[]; loading: boolean; onViewDetail: (item: HousekeepingFeedback) => void }) {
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
      item.room_no.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());

    const matchesHostel = selectedHostel && selectedHostel !== "all" ? item.hostel_name === selectedHostel : true;

    return matchesSearch && matchesHostel;
  });

  const { toPDF, targetRef } = usePDF({ filename: 'housekeeping_records.pdf' });

  const renderTable = () => (
    <table className="w-full">
      <thead>
        <tr className="bg-purple-50 border-b border-purple-200">
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Sr No</th>
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Date</th>
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Room No</th>
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Housekeeper</th>
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Time</th>
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Remarks</th>
        </tr>
      </thead>
      <tbody>
        {filteredData.length === 0 ? (
          <tr>
            <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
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
              <td className="px-4 py-3 text-sm text-gray-600">{item.date}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{item.room_no}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{item.student_name}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{item.time}</td>
              <td className="px-4 py-3 text-sm">
                <div className="flex items-center gap-2">
                  {item.status === "Completed" ? (
                    <>
                      <div className="bg-green-500 rounded-full w-4 h-4 flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                      <span className="font-medium text-gray-900">Completed</span>
                    </>
                  ) : (
                    <>
                      <div className="bg-yellow-400 rounded-full w-4 h-4"></div>
                      <span className="font-medium text-gray-900">Re-clean</span>
                    </>
                  )}
                </div>
              </td>
              <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate" title={item.description}>
                {item.description || 'NA'}
              </td>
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

      <h1 className="text-2xl font-bold text-gray-700">Housekeeping Records</h1>

      {/* Main Content Container */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold">≡</span>
            <h3 className="text-lg font-semibold">List of Records</h3>
          </div>
        </div>

        {/* Search and Actions */}
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 relative">
            <Input
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
          </div>

          <Button onClick={() => toPDF()} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2">
            <Download size={18} /> Download
          </Button>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-600">Loading records...</span>
          </div>
        ) : (
          <>
            {/* Main UI Table */}
            <div className="overflow-x-auto">
              {renderTable()}
            </div>

            {/* Hidden PDF Export Container */}
            <div className="absolute left-[-9999px] top-[-9999px]">
              <div ref={targetRef} className="bg-white p-8 w-[1024px]">
                <div className="mb-6 text-center border-b pb-4">
                  <h2 className="text-2xl font-bold text-gray-800">
                    Housekeeping Report - {selectedHostel && selectedHostel !== 'all' ? selectedHostel : 'All Hostels'}
                  </h2>
                  <p className="text-gray-500 mt-2 font-medium">Generated on: {new Date().toLocaleDateString()}</p>
                </div>
                {renderTable()}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function HousekeepingDetail({ item, onBack: _, onDelete }: { item: HousekeepingFeedback; onBack: () => void; onDelete: () => void }) {
  return (
    <div className="max-w-3xl">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-start mb-6">
          <h3 className="text-lg font-semibold">Housekeeping Record Details</h3>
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
            <label className="text-sm text-gray-500 block mb-1">Record ID</label>
            <p className="text-gray-900 font-medium">{item.id}</p>
          </div>

          <div>
            <label className="text-sm text-gray-500 block mb-1">Date</label>
            <p className="text-gray-900 font-medium">{item.date}</p>
          </div>

          <div>
            <label className="text-sm text-gray-500 block mb-1">Time</label>
            <p className="text-gray-900 font-medium">{item.time}</p>
          </div>

          <div>
            <label className="text-sm text-gray-500 block mb-1">Hostel Name</label>
            <p className="text-gray-900 font-medium">{item.hostel_name}</p>
          </div>

          <div>
            <label className="text-sm text-gray-500 block mb-1">Room No</label>
            <p className="text-gray-900 font-medium">{item.room_no}</p>
          </div>

          <div>
            <label className="text-sm text-gray-500 block mb-1">Student Name</label>
            <p className="text-gray-900 font-medium">{item.student_name}</p>
          </div>

          <div>
            <label className="text-sm text-gray-500 block mb-1">Roll No</label>
            <p className="text-gray-900 font-medium">{item.roll_no}</p>
          </div>

          <div>
            <label className="text-sm text-gray-500 block mb-1">Rating</label>
            <p className="text-gray-900 font-medium text-yellow-500">
              {'⭐'.repeat(item.rating || 0)}
            </p>
          </div>

          <div>
            <label className="text-sm text-gray-500 block mb-1">Status</label>
            <div className="flex items-center gap-2">
              {item.status === "Completed" ? (
                <>
                  <div className="bg-green-500 rounded-full w-4 h-4 flex items-center justify-center">
                    <span className="text-white text-xs">✓</span>
                  </div>
                  <span className="font-medium text-gray-900">Completed</span>
                </>
              ) : (
                <>
                  <div className="bg-yellow-400 rounded-full w-4 h-4"></div>
                  <span className="font-medium text-gray-900">Re-clean</span>
                </>
              )}
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="text-sm text-gray-500 block mb-1">Description/Remarks</label>
            <p className="text-gray-900 font-medium">{item.description || 'No remarks provided'}</p>
          </div>

          {item.attachment && (
            <div className="md:col-span-2">
              <label className="text-sm text-gray-500 block mb-1">Attachment</label>
              <p className="text-gray-900 font-medium">{item.attachment}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
