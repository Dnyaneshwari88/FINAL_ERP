import { useState, useEffect } from 'react';
import { Search, Filter, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from 'sonner';
import { getStudentDashboard, addStudent, removeStudent, Student } from '@/services/hostelService';

interface Defaulter {
  id: number;
  name: string;
}

export default function Students() {
  const [stats, setStats] = useState({ total: 0, outside: 0, inHostel: 0 });
  const [students, setStudents] = useState<Student[]>([]);
  const [defaulters, setDefaulters] = useState<Defaulter[]>([]);

  // Add Student Modal State
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    student_id: '',
    department: '',
    year: '',
    address: '',
    contact: '',
    email: ''
  });

  const fetchData = async () => {
    try {
      const data = await getStudentDashboard();
      setStats(data.stats);
      setStudents(data.students);
      setDefaulters(data.defaulters);
    } catch (error) {
      console.error("Failed to fetch student data", error);
      // Fallback to empty if API fails initially (to avoid blank screen)
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addStudent(formData);
      toast.success('Student added successfully');
      setIsAddOpen(false);
      setFormData({ name: '', student_id: '', department: '', year: '', address: '', contact: '', email: '' });
      fetchData(); // Refresh list
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to add student');
    }
  };

  const handleRemove = async (id: number) => {
    if (!confirm('Are you sure you want to remove this student?')) return;
    try {
      await removeStudent(id);
      toast.success('Student removed');
      fetchData();
    } catch (error) {
      toast.error('Failed to remove student');
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 p-2 sm:p-4">
      {/* Top Section: Stats & Actions */}
      <div className="flex flex-col md:flex-row justify-between gap-6">

        {/* Stats Cards */}
        <div className="flex flex-1 gap-4">
          <Card className="bg-[#bfdbfe] border-none shadow-sm flex-1 p-6 flex flex-col justify-center items-center text-center h-32">
            <div className="text-gray-700 font-medium mb-1">Total Students</div>
            <div className="text-3xl font-bold text-gray-900">{stats.total}</div>
          </Card>
          <Card className="bg-[#bfdbfe] border-none shadow-sm flex-1 p-6 flex flex-col justify-center items-center text-center h-32">
            <div className="text-gray-700 font-medium mb-1">Outside Hostel</div>
            <div className="text-3xl font-bold text-gray-900">{stats.outside}</div>
          </Card>
          <Card className="bg-[#bfdbfe] border-none shadow-sm flex-1 p-6 flex flex-col justify-center items-center text-center h-32">
            <div className="text-gray-700 font-medium mb-1">In Hostel</div>
            <div className="text-3xl font-bold text-gray-900">{stats.inHostel}</div>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3 justify-center sm:min-w-[200px]">
          <Button onClick={() => setIsAddOpen(true)} className="bg-[#93c5fd] hover:bg-[#60a5fa] text-black border border-blue-200 shadow-sm">
            <Plus className="mr-2 h-4 w-4" /> Add Student
          </Button>

        </div>
      </div>

      {/* Content Section: Student List & Defaulters */}
      <div className="flex flex-col lg:flex-row gap-8">

        {/* Left: Student List */}
        <div className="flex-[2] space-y-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input placeholder="Search" className="pl-10" />
            </div>
            <Button variant="ghost" size="icon">
              <Filter className="h-5 w-5 text-gray-500" />
            </Button>
          </div>

          <div className="border rounded-md overflow-hidden bg-white shadow-sm overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[600px]">
              <thead className="bg-gray-200 text-gray-600 font-medium text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 whitespace-nowrap">SR.NO</th>
                  <th className="px-4 py-3 whitespace-nowrap">NAME</th>
                  <th className="px-4 py-3 whitespace-nowrap">ROOM</th>
                  <th className="px-4 py-3 whitespace-nowrap">CONTACT</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">EMAIL</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {students.length === 0 ? (
                  <tr><td colSpan={5} className="text-center p-4 text-gray-500">No students found</td></tr>
                ) : (
                  students.map((student, index) => (
                    <tr key={student.id} className={`${index % 2 === 0 ? 'bg-white' : 'bg-blue-50/50'}`}>
                      <td className="px-4 py-3 text-gray-500">{index + 1}.</td>
                      <td className="px-4 py-3 font-medium text-gray-800">
                        {student.name}
                        <div className="text-xs text-gray-400">{student.student_id}</div>
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {student.room_no ? (
                          <div className="flex flex-col">
                            <span className="font-medium text-blue-600">{student.room_no}</span>
                            <span className="text-[10px] text-gray-400 uppercase">{student.hostel_name}</span>
                          </div>
                        ) : (
                          <span className="text-gray-400 italic">Not Allocated</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-600">{student.contact}</td>
                      <td className="px-4 py-3 text-right text-gray-600">{student.email}</td>
                      <td className="px-4 py-3 text-right">
                        <Button variant="ghost" size="sm" onClick={() => handleRemove(student.id)} className="text-red-500 hover:text-red-700 h-8 w-8 p-0">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Defaulters List */}
        <div className="flex-1 space-y-4">
          <h3 className="text-xl font-semibold text-gray-800">Defaulters List</h3>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input placeholder="Search" className="pl-10 h-9" />
            </div>
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <Filter className="h-4 w-4 text-gray-500" />
            </Button>
          </div>

          <div className="border rounded-md overflow-hidden bg-white shadow-sm">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-200 text-gray-600 font-medium text-xs">
                <tr>
                  <th className="px-4 py-2 w-16">Sr No.</th>
                  <th className="px-4 py-2">Name</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {defaulters.map((defaulter, index) => (
                  <tr key={defaulter.id} className={`${index % 2 !== 0 ? 'bg-blue-50' : 'bg-white'}`}>
                    <td className="px-4 py-3 text-gray-500 font-medium">{index + 1}</td>
                    <td className="px-4 py-3 text-gray-800 font-medium">{defaulter.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Student Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-normal text-gray-700">Add student</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6 mt-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-gray-500 font-normal">Student Name</Label>
              <Input
                id="name" name="name"
                placeholder="Enter Student Name"
                value={formData.name} onChange={handleInputChange} required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="student_id" className="text-gray-500 font-normal">Student ID / Roll No.</Label>
              <Input
                id="student_id" name="student_id"
                value={formData.student_id} onChange={handleInputChange} required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="department" className="text-gray-500 font-normal">Department</Label>
                <Input
                  id="department" name="department"
                  placeholder="Select the department"
                  value={formData.department} onChange={handleInputChange}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="year" className="text-gray-500 font-normal">Year</Label>
                <Input
                  id="year" name="year"
                  placeholder="Select the year"
                  value={formData.year} onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address" className="text-gray-500 font-normal">Address</Label>
              <Input
                id="address" name="address"
                placeholder="Enter the address"
                value={formData.address} onChange={handleInputChange}
              />
            </div>

            <div className="space-y-2 w-1/2">
              <Label htmlFor="contact" className="text-gray-500 font-normal">Student Contact</Label>
              <Input
                id="contact" name="contact"
                placeholder="+91- 99XXXXXXXX"
                value={formData.contact} onChange={handleInputChange}
              />
            </div>

            {/* Hidden email field for backend requirement */}
            <div className="space-y-2 hidden">
              <Input
                id="email" name="email"
                placeholder="Email"
                value={formData.email} onChange={handleInputChange}
              />
            </div>

            <DialogFooter className="gap-2">
              <Button type="button" variant="destructive" onClick={() => setIsAddOpen(false)} className="bg-red-500 hover:bg-red-600">
                Cancel
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700 w-32">
                Submit
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}