import { useState, useEffect } from "react";
import { Search, Download, ChevronRight, Trash2, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { usePDF } from "react-to-pdf";
import api from "@/services/api";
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

// Types
interface ExpenditureItem {
  id: number;
  date: string;
  category: string;
  description: string;
  amount: string;
  vendor: string;
  status: string;
  hostel: string;
  hostel_id?: number; // Added optional for mapping
  vendor_name?: string; // Backend uses vendor_name
  payment_mode?: string;
  bill?: string | null;
  remarks?: string;
}

interface Hostel {
  id: number;
  name: string;
}

// Dummy Data
const initialData: ExpenditureItem[] = [];

export default function Expenditure({ setFullScreen }: { setFullScreen?: (isFull: boolean) => void }) {
  const [data, setData] = useState<ExpenditureItem[]>(initialData);
  const [currentView, setCurrentView] = useState<'list' | 'detail' | 'add'>('list');

  useEffect(() => {
    if (setFullScreen) {
      setFullScreen(currentView === 'add');
    }
  }, [currentView, setFullScreen]);

  const [selectedItem, setSelectedItem] = useState<ExpenditureItem | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const [hostels, setHostels] = useState<Hostel[]>([]);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      // Fetch hostels first to ensure mapping is correct
      const hostelsRes = await api.get('/hostels');
      const hostelsData = Array.isArray(hostelsRes.data) ? hostelsRes.data : [];
      setHostels(hostelsData);

      // Create a map for quick lookup
      const hostelMap = new Map((hostelsData as Hostel[]).map((h: Hostel) => [h.id, h.name]));

      const response = await api.get('/admin/expenditure');

      // Axios returns data directly in response.data
      const result = response.data;

      if (result.status === 200) {
        // Map backend data to frontend model
        // Safely map payload
        const rawData = Array.isArray(result.payload) ? result.payload : [];
        const mappedData = rawData.map((item: any) => ({
          id: item.id,
          date: new Date(item.date).toLocaleDateString(), // Format date
          category: item.category,
          description: item.description,
          amount: `₹${item.amount}`,
          vendor: item.vendor_name, // Map vendor_name to vendor
          status: item.status,
          hostel: hostelMap.get(item.hostel_id) || 'Unknown Hostel', // Dynamic mapping
          hostel_id: item.hostel_id,
          payment_mode: item.payment_mode,
          bill: item.bill,
          remarks: item.remarks
        }));
        setData(mappedData);
      } else {
        console.error("Failed to fetch data:", result.message);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const fetchData = fetchAllData; // Alias for compatibility if needed elsewhere

  const handleDelete = async () => {
    if (selectedItem) {
      try {
        const response = await api.delete(`/admin/expenditure/${selectedItem.id}`);
        const result = response.data;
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
          Expenditure
        </button>
      </div>

      {currentView === 'detail' && selectedItem && (
        <>
          <ChevronRight size={16} />
          <span className="text-gray-900 font-medium">Expenditure #{selectedItem.id}</span>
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
    <div className="font-sans">
      {/* Show breadcrumb when not in list view */}
      {currentView !== 'list' && <Breadcrumb />}

      {currentView === 'list' && (
        <ExpenditureList
          data={data}
          hostels={hostels}
          onViewDetail={(item) => {
            setSelectedItem(item);
            setCurrentView('detail');
          }}
          onAdd={() => setCurrentView('add')}
        />
      )}

      {currentView === 'detail' && selectedItem && (
        <ExpenditureDetail
          item={selectedItem}
          onBack={() => setCurrentView('list')}
          onDelete={() => setShowDeleteDialog(true)}
        />
      )}

      {currentView === 'add' && (
        <AddExpenditureForm
          hostels={hostels}
          onCancel={() => setCurrentView('list')}
          onSubmit={() => {
            fetchData(); // Refresh list
            setCurrentView('list');
          }}
        />
      )}

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Expenditure</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this expenditure record? This action cannot be undone.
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

function ExpenditureList({ data, hostels, onViewDetail, onAdd }: { data: ExpenditureItem[]; hostels: Hostel[]; onViewDetail: (item: ExpenditureItem) => void; onAdd: () => void }) {
  const [search, setSearch] = useState("");
  const [selectedHostel, setSelectedHostel] = useState<string>("");

  const filteredData = data.filter((item) => {
    const matchesSearch =
      item.category.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase()) ||
      item.vendor.toLowerCase().includes(search.toLowerCase());

    const matchesHostel = selectedHostel && selectedHostel !== "all" ? item.hostel === selectedHostel : true;

    return matchesSearch && matchesHostel;
  });

  const { toPDF, targetRef } = usePDF({ filename: 'expenditure.pdf' });

  const renderTable = () => (
    <table className="w-full">
      <thead>
        <tr className="bg-purple-50 border-b border-purple-200">
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">SR NO</th>
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">DATE</th>
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">CATEGORY</th>
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">DESCRIPTION</th>
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">AMOUNT</th>
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">VENDOR NAME</th>
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">STATUS</th>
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
              <td className="px-4 py-3 text-sm text-gray-600">{item.category}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{item.description}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{item.amount}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{item.vendor}</td>
              <td className="px-4 py-3 text-sm">
                <span className="text-green-600 font-medium">{item.status}</span>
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
            {hostels.map((hostel) => (
              <SelectItem key={hostel.id} value={hostel.name}>
                {hostel.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <h1 className="text-2xl font-bold text-gray-700">Expenditure</h1>

      {/* Main Content Container */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold">≡</span>
            <h3 className="text-lg font-semibold">List of Expenditures</h3>
          </div>
        </div>

        {/* Search and Actions */}
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 relative">
            <Input
              placeholder="Search expenditure..."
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
                Expenditure Report - {selectedHostel && selectedHostel !== 'all' ? selectedHostel : 'All Hostels'}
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

function ExpenditureDetail({ item, onBack: _, onDelete }: { item: ExpenditureItem; onBack: () => void; onDelete: () => void }) {
  return (
    <div className="max-w-3xl">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-start mb-6">
          <h3 className="text-lg font-semibold">Expenditure Details</h3>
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
            <label className="text-sm text-gray-500 block mb-1">Expenditure ID</label>
            <p className="text-gray-900 font-medium">{item.id}</p>
          </div>

          <div>
            <label className="text-sm text-gray-500 block mb-1">Date</label>
            <p className="text-gray-900 font-medium">{item.date}</p>
          </div>

          <div>
            <label className="text-sm text-gray-500 block mb-1">Category</label>
            <p className="text-gray-900 font-medium">{item.category}</p>
          </div>

          <div>
            <label className="text-sm text-gray-500 block mb-1">Amount</label>
            <p className="text-gray-900 font-medium">{item.amount}</p>
          </div>

          <div>
            <label className="text-sm text-gray-500 block mb-1">Vendor Name</label>
            <p className="text-gray-900 font-medium">{item.vendor}</p>
          </div>

          <div>
            <label className="text-sm text-gray-500 block mb-1">Status</label>
            <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-700">
              {item.status}
            </span>
          </div>

          <div className="md:col-span-2">
            <label className="text-sm text-gray-500 block mb-1">Description</label>
            <p className="text-gray-900 font-medium">{item.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}


function AddExpenditureForm({ hostels, onCancel, onSubmit }: { hostels: Hostel[]; onCancel: () => void; onSubmit: () => void }) {
  // Form State
  const [formData, setFormData] = useState({
    hostelName: '', // Holds "1", "2", "3" directly
    date: '',
    category: '',
    description: '',
    amount: '',
    vendorName: '',
    paymentMode: '',
    status: 'Pending',
    remarks: '',
    bill: null as File | null,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({ ...prev, bill: e.target.files![0] }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate required hostel
    if (!formData.hostelName) {
      alert("Please select a hostel");
      return;
    }

    const payload = {
      hostel_id: parseInt(formData.hostelName), // Convert to number
      date: formData.date,
      category: formData.category,
      description: formData.description,
      amount: parseFloat(formData.amount),
      vendor_name: formData.vendorName,
      payment_mode: formData.paymentMode,
      status: formData.status,
      remarks: formData.remarks,
      bill: formData.bill ? formData.bill.name : null // Just sending filename for now as per plan
    };

    try {
      const response = await api.post('/admin/expenditure', payload);
      const result = response.data;
      if (result.status === 200) {
        onSubmit();
      } else {
        console.error("Failed to add:", result.message);
        alert("Failed to add record: " + result.message);
      }
    } catch (error) {
      console.error("Error adding record:", error);
      alert("Error adding record");
    }
  };

  return (
    <div className="font-sans">
      <h1 className="text-2xl font-semibold text-gray-700 mb-8">Add Expenditure</h1>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm max-w-5xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-6">

          {/* Hostel Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-600">Hostel Name</label>
            <div className="relative">
              <select
                name="hostelName"
                value={formData.hostelName}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-md border border-gray-300 appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-600"
              >
                <option value="">Select Hostel</option>
                {hostels.map((hostel) => (
                  <option key={hostel.id} value={hostel.id}>
                    {hostel.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={18} />
            </div>
          </div>

          {/* Date */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-600">Date</label>
            <div className="relative">
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-600"
              />
            </div>
          </div>

          {/* Category */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-600">Category</label>
            <div className="relative">
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-md border border-gray-300 appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-600"
              >
                <option value="">Select Category</option>
                <option value="Infrastructure">Infrastructure</option>
                <option value="Staff Salaries">Staff Salaries</option>
                <option value="Utilities">Utilities</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Other">Other</option>
              </select>
              <ChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={18} />
            </div>
          </div>

          {/* Description */}
          <div className="md:col-span-3 flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-600">Description</label>
            <input
              type="text"
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="w-full px-4 py-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Amount */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-600">Amount</label>
            <input
              type="text"
              name="amount"
              placeholder="0.00"
              value={formData.amount}
              onChange={handleChange}
              className="w-full px-4 py-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Vendor Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-600">Vendor Name</label>
            <input
              type="text"
              name="vendorName"
              value={formData.vendorName}
              onChange={handleChange}
              className="w-full px-4 py-2.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Payment Mode */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-600">Payment Mode</label>
            <div className="relative">
              <select
                name="paymentMode"
                value={formData.paymentMode}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-md border border-gray-300 appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-600"
              >
                <option value="">Select Mode</option>
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cheque">Cheque</option>
                <option value="Card">Card</option>
              </select>
              <ChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={18} />
            </div>
          </div>

          {/* Status */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-600">Status</label>
            <div className="relative">
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-md border border-gray-300 appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-600"
              >
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
              <ChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={18} />
            </div>
          </div>

          {/* Bill Upload */}
          <div className="md:col-span-3 flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-600">Bill</label>
            <div className="relative">
              <input
                type="file"
                onChange={handleFileChange}
                className="w-full px-4 py-2 rounded-md border border-gray-300 bg-white text-gray-600 file:mr-4 file:py-0.5 file:px-2 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
              />
            </div>
          </div>

          {/* Remarks */}
          <div className="md:col-span-3 flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-600">Remarks</label>
            <textarea
              name="remarks"
              rows={4}
              value={formData.remarks}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

        </div>

        {/* Buttons */}
        <div className="mt-6 flex items-center justify-start gap-4">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-md bg-[#4F46E5] text-white font-medium hover:bg-indigo-600 transition-colors shadow-sm"
          >
            Save
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2.5 rounded-md bg-red-500 text-white font-medium hover:bg-red-600 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

