import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { createRoomType } from '@/services/hostelService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { useDashboard } from '@/layout/DashboardLayout';

export default function AddRoomType() {
    const navigate = useNavigate();
    const location = useLocation();
    const { setShowTabs, activeTab, setTabs, setActiveTab } = useDashboard();

    // Get hostelId from state
    const preSelectedHostelId = location.state?.hostelId;
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        hostel_id: preSelectedHostelId || '',
        type_name: '',
        total_students: 0,
        fees: 0,
        facilities: [] as string[],
        description: ''
    });

    useEffect(() => {
        // If no hostel ID passed, redirect back
        if (!preSelectedHostelId) {
            navigate('/admin/rooms');
            return;
        }

        // Restore Tabs for continuity
        const roomTabs = [
            { id: 'occupancy', label: 'Occupancy' },
            { id: 'room-details', label: 'Room Details' },
            { id: 'assigned', label: 'Assigned' },
        ];
        setTabs(roomTabs);
        setShowTabs(true);
        setActiveTab('room-details');

        return () => {
            setShowTabs(false);
            setTabs([]);
        };
    }, []);

    // Handle Tab Click (Navigation back to main list)
    useEffect(() => {
        if (activeTab && activeTab !== 'room-details') {
            navigate('/admin/rooms');
        }
    }, [activeTab]);



    const roomTypeOptions = ['1 bed', '2 beds', '3 beds', '4 beds', '6 beds', 'Dormitory'];
    const availableFacilities = ["Fan", "AC", "Cupboard", "Chair", "Table", "Bed", "Shelf", "Attached Washroom", "Balcony"];

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: parseInt(value) || 0 }));
    };

    const handleFacilityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const val = e.target.value;
        if (val && !formData.facilities.includes(val)) {
            setFormData(prev => ({ ...prev, facilities: [...prev.facilities, val] }));
        }
    };

    const removeFacility = (f: string) => {
        setFormData(prev => ({ ...prev, facilities: prev.facilities.filter(item => item !== f) }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.hostel_id) {
            toast.error('Please select a hostel');
            return;
        }
        if (!formData.type_name) {
            toast.error('Please select a room type');
            return;
        }

        setLoading(true);
        try {
            await createRoomType({
                hostel_id: formData.hostel_id,
                type_name: formData.type_name,
                total_students: formData.total_students, // Usually derived from type, but user can edit
                fees: formData.fees,
                facilities: formData.facilities,
                description: formData.description
            });
            toast.success('Room Type added successfully');
            navigate('/admin/rooms');
        } catch (error) {
            console.error('Error adding room type:', error);
            toast.error('Failed to add room type');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            {/* Breadcrumb */}
            <div className="flex items-center gap-4 text-sm text-gray-500 mb-6">
                <span
                    onClick={() => navigate('/admin/rooms')}
                    className="cursor-pointer hover:text-blue-600 hover:underline transition-colors"
                >
                    Room Details
                </span>
                <span>/</span>
                <span className="text-gray-900 font-medium">Add Room types</span>
            </div>

            <h1 className="text-2xl font-bold mb-8">Add Room Information</h1>

            <form onSubmit={handleSubmit} className="space-y-8 bg-white p-0 rounded-lg">
                {/* Hostel Name - Hidden or Displayed as Text? User asked to remove it. Assuming implicit. */}
                {/* If needed, we could fetch hostel name to display it as static text, but let's follow instruction to 'remove' it. */}

                {/* Row: Room Types & Fees */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                        <Label className="text-gray-600">Room Types <span className="text-gray-400 font-normal text-xs">( 2 beds , 3 beds , 4 beds )</span></Label>
                        <select
                            name="type_name"
                            value={formData.type_name}
                            onChange={(e) => {
                                const val = e.target.value;
                                // Auto-set students count based on simple heuristic if 0
                                let students = 0;
                                if (val.includes('1')) students = 1;
                                else if (val.includes('2')) students = 2;
                                else if (val.includes('3')) students = 3;
                                else if (val.includes('4')) students = 4;
                                else if (val.includes('6')) students = 6;

                                setFormData(prev => ({
                                    ...prev,
                                    type_name: val,
                                    total_students: students
                                }));
                            }}
                            className="w-full h-10 px-3 py-2 rounded-md border border-input bg-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                            <option value="">Select</option>
                            {roomTypeOptions.map(opt => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <Label className="text-gray-600">Fees ( INR )</Label>
                        <Input
                            name="fees"
                            type="number"
                            value={formData.fees || ''}
                            onChange={handleNumberChange}
                            className="bg-white"
                        />
                    </div>
                </div>

                {/* Room Facilities */}
                <div className="space-y-2">
                    <Label className="text-gray-600">Room Facilities</Label>
                    <div className="relative">
                        <select
                            onChange={handleFacilityChange}
                            value=""
                            className="w-full h-10 px-3 py-2 rounded-md border border-input bg-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                            <option value="" disabled>Select</option>
                            {availableFacilities.map(f => (
                                <option key={f} value={f}>{f}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                        <span className="text-gray-400 text-xs w-full block mb-1">( Fan, AC, Cupboard, Chair, Table, Bed, Shelf )</span>
                        {formData.facilities.map(f => (
                            <span key={f} className="bg-gray-100 text-xs px-2 py-1 rounded-full flex items-center gap-1 border">
                                {f}
                                <button type="button" onClick={() => removeFacility(f)} className="text-gray-400 hover:text-red-500">×</button>
                            </span>
                        ))}
                    </div>
                </div>

                {/* Room Description */}
                <div className="space-y-2">
                    <Label className="text-gray-600">Room Description</Label>
                    <Textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="E.g Spacious 4 seater with balcony and attached bathroom"
                        className="min-h-[100px] bg-white"
                    />
                </div>

                {/* Buttons */}
                <div className="flex gap-4 pt-4">
                    <Button
                        type="button"
                        onClick={() => navigate('/admin/rooms')}
                        className="bg-red-600 hover:bg-red-700 text-white min-w-[100px]"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={loading}
                        className="bg-blue-600 hover:bg-blue-700 text-white min-w-[100px]"
                    >
                        {loading ? 'Saving...' : 'Save'}
                    </Button>
                </div>
            </form>
        </div>
    );
}
