import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Building, Trash2, Search } from 'lucide-react';
import { getAllHostels, Hostel, deleteHostel } from '@/services/hostelService';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export default function Occupancy() {
    const [hostels, setHostels] = useState<Hostel[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();
    const location = useLocation();

    // Check for highlighted hostel from dashboard navigation
    const highlightedHostelId = location.state?.highlightHostelId;

    useEffect(() => {
        if (highlightedHostelId) {
            // Optional: scroll to the element if needed, 
            // or just rely on visual highlight.
            // Keeping it simple with visual highlight for now.
        }
    }, [highlightedHostelId]);

    const filteredHostels = hostels.filter(hostel =>
        hostel.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    useEffect(() => {
        fetchHostels();
    }, []);

    const fetchHostels = async () => {
        try {
            const data = await getAllHostels();
            if (Array.isArray(data)) {
                setHostels(data);
            } else {
                setHostels([]);
            }
        } catch (error) {
            console.error('Error fetching hostels:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if (!confirm('Are you sure you want to delete this hostel?')) return;
        try {
            await deleteHostel(id);
            fetchHostels();
        } catch (error) {
            console.error("Error deleting hostel", error);
        }
    }

    // Circular Progress Component
    const CircularProgress = ({ percentage, color }: { percentage: number, color: string }) => {
        const radius = 35;
        const circumference = 2 * Math.PI * radius;
        const strokeDashoffset = circumference - (percentage / 100) * circumference;

        return (
            <div className="relative flex items-center justify-center">
                <svg className="transform -rotate-90 w-24 h-24">
                    <circle
                        cx="48"
                        cy="48"
                        r={radius}
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        className="text-gray-200"
                    />
                    <circle
                        cx="48"
                        cy="48"
                        r={radius}
                        stroke={color}
                        strokeWidth="8"
                        fill="transparent"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        className="transition-all duration-1000 ease-out"
                    />
                </svg>
                <span className="absolute text-xl font-bold">{percentage}%</span>
            </div>
        );
    };

    if (loading) {
        return <div className="p-8 text-center">Loading hostels...</div>;
    }

    return (
        <div className="space-y-4 sm:space-y-6">
            {/* Search and Add Button */}
            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 bg-white p-3 sm:p-4 rounded-lg shadow-sm">
                <div className="relative w-full max-w-md">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                        placeholder="Search by hostel"
                        className="pl-10 border-gray-200"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <Button onClick={() => navigate('/admin/rooms/add')} className="bg-[#7181e7] hover:bg-[#5f6fd4]">
                    + Add Hostel
                </Button>
            </div>

            {hostels.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-lg shadow-sm">
                    <Building className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-700">No hostels found</h3>
                    <p className="text-gray-500">Add a new hostel to get started.</p>
                </div>
            ) : (
                <div className="flex flex-col gap-4">
                    {filteredHostels.map((hostel: any, index) => {
                        const total = (hostel.occupied || 0) + (hostel.vacant || 0);
                        const percentage = total > 0 ? Math.round(((hostel.occupied || 0) / total) * 100) : 0;

                        // Dynamic color based on percentage
                        let color = "#10B981"; // Green (Low occupancy: < 50%)
                        if (percentage >= 50 && percentage <= 85) color = "#F59E0B"; // Yellow (Medium: 50-85%)
                        if (percentage > 85) color = "#EF4444"; // Red (High: > 85%)

                        return (
                            <Card
                                key={hostel.id}
                                onClick={() => navigate(`/admin/rooms/${hostel.id}`)}
                                className={`
                                    hover:shadow-md transition-all border-none cursor-pointer
                                    ${Number(hostel.id) === Number(highlightedHostelId)
                                        ? 'ring-4 ring-blue-400 bg-blue-50 shadow-lg scale-[1.01]'
                                        : 'bg-[#F3F4F6]'}
                                `}
                            >
                                <CardContent className="p-4 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6">
                                    {/* Left: Progress */}
                                    <div className="flex items-center gap-6">
                                        <div className="flex flex-col items-center">
                                            <h3 className="text-xl font-semibold mb-2">{hostel.name}</h3>
                                            <CircularProgress percentage={percentage} color={color} />
                                        </div>
                                    </div>

                                    {/* Middle: Stats */}
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 flex-1">
                                        <div className="bg-[#E5E7EB] p-3 rounded-md text-center">
                                            <div className="text-sm font-medium text-gray-600">Total floors</div>
                                            <div className="text-lg font-bold"> {hostel.total_floors}</div>
                                        </div>
                                        <div className="bg-[#E5E7EB] p-3 rounded-md text-center">
                                            <div className="text-sm font-medium text-gray-600">Total rooms</div>
                                            <div className="text-lg font-bold">{hostel.total_rooms}</div>
                                        </div>
                                        <div className="bg-[#E5E7EB] p-3 rounded-md text-center">
                                            <div className="text-sm font-medium text-gray-600">Total beds</div>
                                            <div className="text-lg font-bold">{hostel.total_beds}</div>
                                        </div>
                                        <div className="bg-[#E5E7EB] p-3 rounded-md text-center">
                                            <div className="text-sm font-medium text-gray-600">Occupied</div>
                                            <div className="text-lg font-bold">{hostel.occupied}</div>
                                        </div>
                                        <div className="bg-[#E5E7EB] p-3 rounded-md text-center">
                                            <div className="text-sm font-medium text-gray-600">Vacant</div>
                                            <div className="text-lg font-bold">{hostel.vacant}</div>
                                        </div>
                                    </div>

                                    {/* Right: Actions */}
                                    <div className="flex flex-col gap-2 min-w-[120px]">
                                        <Button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                navigate(`/admin/rooms/edit/${hostel.id}`);
                                            }}
                                            className="bg-[#7181e7] hover:bg-[#5f6fd4] text-white"
                                        >
                                            Edit +
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            className="bg-[#F87171] hover:bg-[#EF4444] text-white"
                                            onClick={(e) => handleDelete(e, hostel.id)}
                                        >
                                            Remove <Trash2 className="ml-2 h-4 w-4" />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            )}
        </div>
    );
}
