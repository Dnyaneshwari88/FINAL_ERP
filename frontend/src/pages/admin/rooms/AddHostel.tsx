import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar } from 'lucide-react';
import { createHostel, getHostelById, updateHostel } from '@/services/hostelService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { useDashboard } from '@/layout/DashboardLayout';

export default function AddHostel() {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditMode = !!id;
    const [loading, setLoading] = useState(false);
    const { setShowTabs, activeTab, setTabs, setActiveTab } = useDashboard();

    const [formData, setFormData] = useState({
        name: '',
        owner_name: '',
        contact: '',
        email: '',
        address: '',
        total_floors: 0,
        total_rooms: 0,
        total_beds: 0,
        room_types: [] as string[],
        occupied: 0,
        vacant: 0,
        date: new Date().toISOString().split('T')[0]
    });

    useEffect(() => {
        // Restore Tabs for continuity
        const roomTabs = [
            { id: 'occupancy', label: 'Occupancy' },
            { id: 'room-details', label: 'Room Details' },
            { id: 'assigned', label: 'Assigned' },
        ];
        setTabs(roomTabs);
        setShowTabs(true);
        setActiveTab('occupancy'); // Keep 'Occupancy' highlighted

        return () => {
            setShowTabs(false);
            setTabs([]);
        };
    }, []);

    // Handle Tab Click (Navigation back to main list)
    useEffect(() => {
        if (activeTab && activeTab !== 'occupancy') {
            navigate('/admin/rooms');
        }
    }, [activeTab]);

    useEffect(() => {
        if (isEditMode && id) {
            fetchHostelData(id);
        }
    }, [id]);

    const fetchHostelData = async (hostelId: string) => {
        try {
            setLoading(true);
            const data = await getHostelById(hostelId);
            setFormData({
                name: data.name,
                owner_name: data.owner_name,
                contact: data.contact,
                email: data.email,
                address: data.address,
                total_floors: data.total_floors,
                total_rooms: data.total_rooms,
                total_beds: data.total_beds,
                room_types: Array.isArray(data.room_types) ? data.room_types : (typeof data.room_types === 'string' ? JSON.parse(data.room_types) : []),
                occupied: data.occupied,
                vacant: data.vacant,
                date: data.date ? new Date(data.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
            });
        } catch (error) {
            console.error('Error fetching hostel details:', error);
            toast.error('Failed to load hostel details');
        } finally {
            setLoading(false);
        }
    };

    const roomTypeOptions = ['1 seater', '2 seater', '3 seater', '4 seater', '6 seater', 'Dormitory'];

    // Auto-calculate total beds when rooms or types change
    useEffect(() => {
        if (formData.total_rooms >= 0 && formData.room_types.length > 0) {
            const firstType = formData.room_types[0];
            const capacityMatch = firstType.match(/(\d+)/);
            const capacity = capacityMatch ? parseInt(capacityMatch[0]) : (firstType === 'Dormitory' ? 10 : 1);
            
            const calculatedBeds = formData.total_rooms * capacity;
            setFormData(prev => ({ 
                ...prev, 
                total_beds: calculatedBeds,
                vacant: Math.max(0, calculatedBeds - (prev.occupied || 0))
            }));
        }
    }, [formData.total_rooms, formData.room_types]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: parseInt(value) || 0 }));
    };

    const handleRoomTypeSelect = (value: string) => {
        if (!formData.room_types.includes(value)) {
            setFormData(prev => ({ ...prev, room_types: [...prev.room_types, value] }));
        }
    };

    const removeRoomType = (type: string) => {
        setFormData(prev => ({ ...prev, room_types: prev.room_types.filter(t => t !== type) }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (isEditMode && id) {
                await updateHostel(id, formData);
                toast.success('Hostel updated successfully');
            } else {
                await createHostel(formData);
                toast.success('Hostel added successfully');
            }
            navigate('/admin/rooms');
        } catch (error) {
            console.error('Error creating hostel:', error);
            toast.error('Failed to create hostel');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 space-y-6 max-w-5xl mx-auto">
            <div className="flex items-center gap-4 text-sm text-gray-500 mb-6">
                <span
                    onClick={() => navigate('/admin/rooms')}
                    className="cursor-pointer hover:text-blue-600 hover:underline transition-colors"
                >
                    Occupancy
                </span>
                <span>/</span>
                <span className="text-gray-900 font-medium">{isEditMode ? 'Edit Hostel' : 'Add Hostel'} Information</span>
            </div>

            <div className="flex items-center justify-between mb-4">
                <h1 className="text-2xl font-bold">{isEditMode ? 'Edit Hostel Information' : 'Add Hostel Information'}</h1>
            </div>

            <Card className="border-none shadow-none">
                <CardContent className="p-0">
                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* Row 1 */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="name" className="text-gray-600">Hostel Name</Label>
                                <Input
                                    id="name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    className="bg-white"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="date" className="text-gray-600">Date</Label>
                                <div className="relative">
                                    <Input
                                        id="date"
                                        name="date"
                                        type="date"
                                        value={formData.date}
                                        onChange={handleChange}
                                        className="bg-white pr-10"
                                    />
                                    <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-gray-600">Room Types ( {roomTypeOptions.slice(0, 3).join(', ')}... )</Label>
                                <div className="relative">
                                    <select
                                        className="w-full h-10 px-3 py-2 rounded-md border border-input bg-white text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                        onChange={(e) => handleRoomTypeSelect(e.target.value)}
                                        value=""
                                    >
                                        <option value="" disabled>Select</option>
                                        {roomTypeOptions.map(type => (
                                            <option key={type} value={type}>{type}</option>
                                        ))}
                                    </select>
                                </div>
                                {/* Selected types display */}
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {formData.room_types.map(type => (
                                        <span key={type} className="bg-gray-100 text-xs px-2 py-1 rounded-full flex items-center gap-1">
                                            {type}
                                            <button type="button" onClick={() => removeRoomType(type)} className="text-gray-500 hover:text-red-500">×</button>
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Row 2 */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="total_floors" className="text-gray-600">Total Floors</Label>
                                <Input
                                    id="total_floors"
                                    name="total_floors"
                                    type="number"
                                    min="0"
                                    value={formData.total_floors}
                                    onChange={handleNumberChange}
                                    className="bg-white"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="total_rooms" className="text-gray-600">Total Rooms</Label>
                                <Input
                                    id="total_rooms"
                                    name="total_rooms"
                                    type="number"
                                    min="0"
                                    value={formData.total_rooms}
                                    onChange={handleNumberChange}
                                    className="bg-white"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="total_beds" className="text-gray-600">Total Beds</Label>
                                <Input
                                    id="total_beds"
                                    name="total_beds"
                                    type="number"
                                    min="0"
                                    value={formData.total_beds}
                                    onChange={handleNumberChange}
                                    className="bg-gray-50 font-semibold"
                                    readOnly
                                />
                            </div>
                        </div>

                        {/* Occupied and Vacant */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="occupied" className="text-gray-600">Occupied</Label>
                                <Input
                                    id="occupied"
                                    name="occupied"
                                    type="number"
                                    min="0"
                                    value={formData.occupied}
                                    onChange={handleNumberChange}
                                    className="bg-white"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="vacant" className="text-gray-600">Vacant</Label>
                                <Input
                                    id="vacant"
                                    name="vacant"
                                    type="number"
                                    min="0"
                                    value={formData.vacant}
                                    onChange={handleNumberChange}
                                    className="bg-white"
                                />
                            </div>
                        </div>

                        {/* Row 3 */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="owner_name" className="text-gray-600">Owner Name</Label>
                                <Input id="owner_name" name="owner_name" value={formData.owner_name} onChange={handleChange} className="bg-white" />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="contact" className="text-gray-600">Owner Contact</Label>
                                <Input id="contact" name="contact" value={formData.contact} onChange={handleChange} placeholder="+91- 99XXXXXXXX" className="bg-white" />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-gray-600">Email</Label>
                                <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} className="bg-white" />
                            </div>
                        </div>

                        {/* Address */}
                        <div className="space-y-2">
                            <Label htmlFor="address" className="text-gray-600">Address of Hostel</Label>
                            <Textarea
                                id="address"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                className="bg-white min-h-[100px]"
                            />
                        </div>

                        {/* Buttons */}
                        <div className="flex gap-4 pt-4">
                            <Button
                                type="button"
                                variant="destructive"
                                onClick={() => navigate('/admin/rooms')}
                                className="bg-red-500 hover:bg-red-600 text-white min-w-[100px]"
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
                </CardContent>
            </Card>
        </div>
    );
}
