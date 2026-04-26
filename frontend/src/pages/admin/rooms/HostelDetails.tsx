import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit, Trash2 } from 'lucide-react';
import { getHostelById, deleteHostel, Hostel } from '@/services/hostelService';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useDashboard } from '@/layout/DashboardLayout';

export default function HostelDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [hostel, setHostel] = useState<Hostel | null>(null);
    const [loading, setLoading] = useState(true);
    const { setShowTabs, activeTab, setTabs, setActiveTab } = useDashboard();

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
        // If user clicks another tab, navigate back to main Rooms page with that tab active
        // But since we force SetActiveTab('occupancy') on mount, we need to be careful not to loop.
        // Actually, the DashboardLayout likely calls setActiveTab when clicked.
        // If activeTab changes FROM 'occupancy' TO something else, we should navigate.
        if (activeTab && activeTab !== 'occupancy') {
            // In a real scenario we'd pass state to set that tab active on destination, 
            // but Rooms.tsx resets to 'occupancy' on mount currently. 
            // Ideally Rooms.tsx should read generic state or we just go back to rooms.
            navigate('/admin/rooms');
        }
    }, [activeTab]);


    useEffect(() => {
        if (id) {
            fetchHostelDetails(id);
        }
    }, [id]);

    const fetchHostelDetails = async (hostelId: string) => {
        try {
            const data = await getHostelById(hostelId);
            setHostel(data);
        } catch (error) {
            console.error('Error fetching hostel details:', error);
            toast.error('Failed to load hostel details');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading details...</div>;
    if (!hostel) return <div className="p-8 text-center">Hostel not found</div>;

    const DetailItem = ({ label, value, fullWidth = false }: { label: string, value: string | number, fullWidth?: boolean }) => (
        <div className={`space-y-1 ${fullWidth ? 'col-span-1 md:col-span-2' : ''}`}>
            <div className="text-xs font-semibold text-gray-500 uppercase">{label}</div>
            <div className="text-base text-gray-800 font-medium">{value || 'N/A'}</div>
        </div>
    );

    return (
        <div className="p-6 max-w-6xl mx-auto">
            <div className="flex items-center gap-4 text-sm text-gray-500 mb-6">
                <span
                    onClick={() => navigate('/admin/rooms')}
                    className="cursor-pointer hover:text-blue-600 hover:underline transition-colors"
                >
                    Occupancy
                </span>
                <span>/</span>
                <span className="text-gray-900 font-medium">Hostel Information</span>
            </div>

            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-1">Hostel Information</h1>
            </div>

            <div className="bg-white rounded-lg p-0">
                <h2 className="text-xl font-semibold text-gray-600 mb-6">General</h2>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-y-10 gap-x-4">
                    <DetailItem label="Hostel Name" value={hostel.name} />
                    <DetailItem label="Owner Name" value={hostel.owner_name} />
                    <DetailItem label="Contact" value={hostel.contact} />
                    <DetailItem label="Email" value={hostel.email} />

                    <DetailItem label="Total Floors" value={hostel.total_floors} />
                    <DetailItem label="Total Rooms" value={hostel.total_rooms} />
                    <DetailItem label="Total Beds" value={hostel.total_beds} />
                    <DetailItem label="Room Types" value={
                        Array.isArray(hostel.room_types)
                            ? hostel.room_types.join(", ")
                            : typeof hostel.room_types === 'string'
                                ? JSON.parse(hostel.room_types).join(", ")
                                : "N/A"
                    } />

                    <DetailItem label="Address" value={hostel.address} fullWidth />
                    <DetailItem label="Date Added" value={new Date(hostel.date || hostel.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} />
                </div>
            </div>
        </div>
    );
}
