import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getRoomTypeById, RoomType } from '@/services/hostelService';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useDashboard } from '@/layout/DashboardLayout';
import { ArrowLeft, Bed, IndianRupee, Users } from 'lucide-react';

export default function RoomTypeDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { setShowTabs, activeTab, setTabs, setActiveTab } = useDashboard();

    const [roomType, setRoomType] = useState<RoomType | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Restore Tabs for continuity
        const roomTabs = [
            { id: 'occupancy', label: 'Occupancy' },
            { id: 'room-details', label: 'Room Details' },
            { id: 'assigned', label: 'Assigned' },
        ];
        setTabs(roomTabs);
        setShowTabs(true);
        setActiveTab('room-details');

        if (id) {
            fetchRoomTypeDetails(id);
        }

        return () => {
            setShowTabs(false);
            setTabs([]);
        };
    }, [id]);

    const fetchRoomTypeDetails = async (roomTypeId: string) => {
        try {
            const data = await getRoomTypeById(roomTypeId);
            // Parse facilities if string
            const facilities = typeof data.facilities === 'string' ? JSON.parse(data.facilities) : data.facilities;
            setRoomType({ ...data, facilities });
        } catch (error) {
            console.error('Error fetching details:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading details...</div>;
    if (!roomType) return <div className="p-8 text-center">Room Type not found</div>;

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-6">
            {/* Breadcrumb / Back Navigation */}
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                <Button variant="ghost" size="sm" onClick={() => navigate('/admin/rooms')} className="p-0 hover:bg-transparent hover:underline text-gray-500 flex gap-1 items-center">
                    <ArrowLeft className="h-4 w-4" /> Back to Room Details
                </Button>
                <span>/</span>
                <span className="text-gray-900 font-medium">{roomType.type_name}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main Info Card */}
                <Card className="col-span-2 shadow-sm border-gray-200">
                    <CardHeader>
                        <CardTitle className="text-xl text-blue-700">{roomType.type_name}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Description */}
                        <div>
                            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Description</h3>
                            <p className="text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-md">
                                {roomType.description || 'No description provided.'}
                            </p>
                        </div>

                        {/* Facilities */}
                        <div>
                            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Facilities</h3>
                            <div className="flex flex-wrap gap-2">
                                {roomType.facilities?.length > 0 ? (
                                    roomType.facilities.map((f, index) => (
                                        <span key={index} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium border border-blue-100">
                                            {f}
                                        </span>
                                    ))
                                ) : (
                                    <span className="text-gray-400 italic">No facilities listed</span>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Stats Card */}
                <div className="space-y-4">
                    <Card className="shadow-sm border-gray-200">
                        <CardContent className="pt-6 flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Total Capacity</p>
                                <p className="text-2xl font-bold text-gray-900 mt-1">{roomType.total_students} <span className="text-sm font-normal text-gray-400">Students</span></p>
                            </div>
                            <div className="p-3 bg-indigo-50 rounded-full text-indigo-600">
                                <Users className="h-6 w-6" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm border-gray-200">
                        <CardContent className="pt-6 flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Fees (Per Student)</p>
                                <p className="text-2xl font-bold text-gray-900 mt-1">₹ {roomType.fees}</p>
                            </div>
                            <div className="p-3 bg-green-50 rounded-full text-green-600">
                                <IndianRupee className="h-6 w-6" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm border-gray-200 bg-gray-50">
                        <CardContent className="pt-6">
                            <h4 className="font-semibold text-gray-700 mb-2">Details</h4>
                            <ul className="text-sm space-y-2 text-gray-600">
                                <li className="flex justify-between"><span>Hostel ID:</span> <span>{roomType.hostel_id}</span></li>
                                <li className="flex justify-between"><span>Type ID:</span> <span>{roomType.id}</span></li>
                            </ul>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
