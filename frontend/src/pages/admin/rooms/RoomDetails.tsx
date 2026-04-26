import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Trash2 } from 'lucide-react';
import { getAllHostels, Hostel, getRoomTypesByHostel, RoomType, deleteRoomType } from '@/services/hostelService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

export default function RoomDetails() {
    const navigate = useNavigate();
    const [hostels, setHostels] = useState<Hostel[]>([]);
    const [selectedHostelId, setSelectedHostelId] = useState<string>('');
    const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchHostels();
    }, []);

    useEffect(() => {
        if (selectedHostelId) {
            fetchRoomTypes(selectedHostelId);
        } else {
            setRoomTypes([]);
        }
    }, [selectedHostelId]);

    const fetchHostels = async () => {
        try {
            const data = await getAllHostels();
            setHostels(data);
            if (data.length > 0) {
                setSelectedHostelId(String(data[0].id));
            }
        } catch (error) {
            console.error('Error fetching hostels:', error);
        }
    };

    const fetchRoomTypes = async (hostelId: string) => {
        setLoading(true);
        try {
            const data = await getRoomTypesByHostel(hostelId);
            setRoomTypes(data.map((rt: any) => ({
                ...rt,
                facilities: typeof rt.facilities === 'string' ? JSON.parse(rt.facilities) : rt.facilities
            })));
        } catch (error) {
            console.error('Error fetching room types:', error);
            toast.error('Failed to load room types');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Delete this room type?')) return;
        try {
            await deleteRoomType(id);
            toast.success('Room type deleted');
            if (selectedHostelId) fetchRoomTypes(selectedHostelId);
        } catch (error) {
            console.error('Error deleting:', error);
            toast.error('Failed to delete');
        }
    };

    const filteredRoomTypes = roomTypes.filter(rt =>
        rt.type_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Top Controls */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
                {/* Hostel Selector */}
                <div className="w-full md:w-64">
                    <select
                        className="w-full p-2 border rounded-md bg-white shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        value={selectedHostelId}
                        onChange={(e) => setSelectedHostelId(e.target.value)}
                    >
                        {hostels.map(h => (
                            <option key={h.id} value={h.id}>{h.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Search and Add Button */}
            <div className="flex justify-between items-center bg-gray-50 p-4 rounded-lg">
                <div className="relative w-full max-w-md">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                        placeholder="Search"
                        className="pl-10 border-gray-200 bg-white"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <Button
                    onClick={() => navigate('/admin/rooms/add-room-type', { state: { hostelId: selectedHostelId } })}
                    className="bg-[#7181e7] hover:bg-[#5f6fd4]"
                >
                    Add Room Type +
                </Button>
            </div>

            {/* Room Types List */}
            {loading ? (
                <div className="text-center py-10">Loading room types...</div>
            ) : filteredRoomTypes.length === 0 ? (
                <div className="text-center py-20 bg-gray-50 rounded-lg">
                    <p className="text-gray-500">No room types found for this hostel.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredRoomTypes.map((rt) => (
                        <div
                            key={rt.id}
                            onClick={() => navigate(`/admin/rooms/type/${rt.id}`)}
                            className="bg-[#F0F4FF] rounded-lg p-6 relative cursor-pointer hover:shadow-md transition-shadow"
                        >
                            <h3 className="text-lg font-semibold mb-4 text-gray-800">{rt.type_name}</h3>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {/* Total Student */}
                                <div className="bg-white p-4 rounded-md shadow-sm text-center">
                                    <div className="text-gray-500 text-sm mb-1">Total Student</div>
                                    <div className="text-xl font-bold text-gray-800">{rt.total_students}</div>
                                </div>

                                {/* Fees */}
                                <div className="bg-white p-4 rounded-md shadow-sm text-center">
                                    <div className="text-gray-500 text-sm mb-1">Fees</div> {/* Fixed typo "Fess" from screenshot */}
                                    <div className="text-xl font-bold text-gray-800">{rt.fees}</div>
                                </div>

                                {/* Facilities */}
                                <div className="bg-white p-4 rounded-md shadow-sm">
                                    <div className="text-gray-500 text-sm mb-2">Facilities :</div>
                                    <div className="text-gray-700 text-sm leading-relaxed">
                                        {Array.isArray(rt.facilities) ? rt.facilities.join(', ') : 'None'}
                                    </div>
                                </div>
                            </div>

                            {/* Delete Button (Optional for admin) */}
                            <button
                                onClick={() => handleDelete(rt.id)}
                                className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors"
                            >
                                <Trash2 className="h-5 w-5" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
