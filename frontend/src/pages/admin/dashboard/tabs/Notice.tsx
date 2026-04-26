import { useState, useEffect } from 'react';
import { Search, Download, ArrowLeft, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { getNotices, addNotice, deleteNotice, Notice as NoticeType } from '@/services/hostelService';
import { toast } from 'sonner';

export default function Notice() {
  const [notices, setNotices] = useState<NoticeType[]>([]);
  const [isAddMode, setIsAddMode] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    reference_id: '',
    date: '',
    title: '',
    description: ''
  });
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      const data = await getNotices();
      setNotices(data);
    } catch (error) {
      console.error('Failed to fetch notices', error);
      toast.error('Failed to load notices');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this notice?')) {
      try {
        await deleteNotice(id);
        toast.success('Notice deleted successfully');
        fetchNotices(); // Refresh list
      } catch (error) {
        console.error('Error deleting notice:', error);
        toast.error('Failed to delete notice');
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = new FormData();
      data.append('reference_id', formData.reference_id);
      data.append('date', formData.date);
      data.append('title', formData.title);
      data.append('description', formData.description);
      if (file) {
        data.append('file', file);
      }

      await addNotice(data);
      toast.success('Notice added successfully');
      setIsAddMode(false);
      fetchNotices();
      // Reset form
      setFormData({ reference_id: '', date: '', title: '', description: '' });
      setFile(null);
    } catch (error) {
      console.error('Error adding notice:', error);
      toast.error('Failed to add notice');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (filename: string) => {
    if (!filename) {
      toast.error("No attachment found");
      return;
    }
    // Extract just the filename if it's a full path (though backend stores just filename usually)
    const name = filename.split(/[/\\]/).pop();
    window.open(`http://localhost:3001/api/notices/download/${name}`, '_blank');
  };

  // Add Notice Form View
  if (isAddMode) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" onClick={() => setIsAddMode(false)} className="p-0 h-auto hover:bg-transparent">
            <ArrowLeft className="h-6 w-6 text-gray-600" />
          </Button>
          <h2 className="text-2xl font-semibold text-gray-800">Add New Notice</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="reference_id">Reference ID</Label>
              <Input
                id="reference_id"
                name="reference_id"
                value={formData.reference_id}
                onChange={handleInputChange}
                placeholder="Enter Reference ID"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                name="date"
                type="date"
                value={formData.date}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Notice Title</Label>
            <Input
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Enter Notice Title"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Notice Description</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Enter description..."
              className="min-h-[100px]"
            />
          </div>

          <div className="space-y-2">
            <Label>Upload Attachment</Label>
            <div className="flex items-center gap-4">
              <Input
                type="file"
                onChange={handleFileChange}
                className="w-auto"
              />
              <span className="text-sm text-gray-500">
                {file ? file.name : 'No file chosen'}
              </span>
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white min-w-[100px]">
              {loading ? 'Saving...' : 'Share'}
            </Button>
            <Button type="button" variant="destructive" onClick={() => setIsAddMode(false)} className="bg-red-500 hover:bg-red-600 text-white min-w-[100px]">
              Cancel
            </Button>
          </div>
        </form>
      </div>
    );
  }

  // List View
  return (
    <div className="space-y-4 sm:space-y-6 p-2 sm:p-4">
      {/* Top Section: Search & Add */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
        <div className="relative flex-1 max-w-2xl bg-gray-100 rounded-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 h-4 w-4" />
          <Input
            placeholder="Search"
            className="pl-10 bg-transparent border-none shadow-none focus-visible:ring-0"
          />
        </div>
        <Button onClick={() => setIsAddMode(true)} className="bg-[#8baff6] hover:bg-[#7aa0e6] text-black min-w-[100px]">
          Add +
        </Button>
      </div>

      {/* Table Section */}
      <div className="border rounded-md overflow-hidden bg-white shadow-sm border-gray-300 overflow-x-auto">
        <table className="w-full text-left min-w-[500px]">
          <thead className="bg-[#cbdcfc] text-black font-medium text-sm">
            <tr>
              <th className="px-3 sm:px-6 py-3 sm:py-4 w-16 sm:w-24 whitespace-nowrap">Sr.No</th>
              <th className="px-3 sm:px-6 py-3 sm:py-4 w-28 sm:w-40 whitespace-nowrap">Date</th>
              <th className="px-3 sm:px-6 py-3 sm:py-4">Notices</th>
              <th className="px-3 sm:px-6 py-3 sm:py-4 text-right w-24 sm:w-32 whitespace-nowrap">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {notices.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                  No notices found. Add one to get started.
                </td>
              </tr>
            ) : (
              notices.map((notice, index) => (
                <tr key={notice.id} className="hover:bg-gray-50">
                  <td className="px-3 sm:px-6 py-3 sm:py-4 text-gray-600 text-sm sm:text-base">{index + 1}.</td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 text-gray-600 text-sm sm:text-base whitespace-nowrap">
                    {notice.date ? new Date(notice.date).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 text-gray-800 text-sm sm:text-base">{notice.title}</td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 text-right">
                    <div className="flex justify-end gap-3">
                      {notice.file_path && (
                        <Download
                          onClick={() => handleDownload(notice.file_path)}
                          className="h-5 w-5 text-gray-600 cursor-pointer hover:text-gray-900"
                        />
                      )}
                      <Trash2
                        onClick={() => handleDelete(notice.id)}
                        className="h-5 w-5 text-red-500 cursor-pointer hover:text-red-700"
                      />
                    </div>
                  </td>
                </tr>
              ))
            )}

            {/* Visual spacing if list is short */}
            {notices.length > 0 && notices.length < 5 && (
              <>
                <tr className="h-32"><td></td><td></td><td></td><td></td></tr>
                <tr className="h-32 bg-blue-50/20"><td></td><td></td><td></td><td></td></tr>
              </>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}