import { useState, useEffect } from 'react';
import { getAllHostels, Hostel, getAssignedRooms, AssignedRoom } from '@/services/hostelService';

export default function Assigned() {
    const [hostels, setHostels] = useState<Hostel[]>([]);
    const [rooms, setRooms] = useState<AssignedRoom[]>([]);
    const [filters, setFilters] = useState({
        hostel_id: '',
        floor: '',
        room_number: ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchHostels();
        fetchRooms();
    }, []);

    useEffect(() => {
        fetchRooms();
    }, [filters.hostel_id, filters.floor]);

    const fetchHostels = async () => {
        try {
            const data = await getAllHostels();
            setHostels(data);
            if (data.length > 0 && !filters.hostel_id) {
                setFilters(prev => ({ ...prev, hostel_id: String(data[0].id) }));
            }
        } catch (error) {
            console.error('Error fetching hostels:', error);
        }
    };

    const fetchRooms = async () => {
        setLoading(true);
        try {
            const data = await getAssignedRooms(filters);
            setRooms(data);
        } catch (error) {
            console.error('Error fetching assigned rooms:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (key: string, value: string) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    // Build dynamic floor options from the selected hostel
    const selectedHostel = hostels.find(h => String(h.id) === filters.hostel_id);
    const totalFloors = selectedHostel?.total_floors ?? 6;
    const floorOptions = Array.from({ length: totalFloors }, (_, i) => i + 1);

    // Unique room numbers available in current result set
    const uniqueRoomNumbers = rooms
        .map(r => r.room_number)
        .filter((v, i, a) => a.indexOf(v) === i)
        .sort((a, b) => Number(a) - Number(b));

    return (
        <div className="space-y-6">
            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Hostel */}
                <div className="bg-gray-50 p-2 rounded-md flex items-center justify-center">
                    <select
                        className="bg-transparent text-gray-700 font-medium outline-none w-full text-center"
                        value={filters.hostel_id}
                        onChange={(e) => handleFilterChange('hostel_id', e.target.value)}
                    >
                        <option value="">All Hostels</option>
                        {hostels.map(h => (
                            <option key={h.id} value={h.id}>{h.name}</option>
                        ))}
                    </select>
                </div>

                {/* Floor – dynamic based on selected hostel's total_floors */}
                <div className="bg-gray-50 p-2 rounded-md flex items-center justify-center">
                    <select
                        className="bg-transparent text-gray-700 font-medium outline-none w-full text-center"
                        value={filters.floor}
                        onChange={(e) => handleFilterChange('floor', e.target.value)}
                    >
                        <option value="">All Floors</option>
                        {floorOptions.map(f => (
                            <option key={f} value={f}>Floor {f}</option>
                        ))}
                    </select>
                </div>

                {/* Room No – populated from current result set */}
                <div className="bg-gray-50 p-2 rounded-md flex items-center justify-center">
                    <select
                        className="bg-transparent text-gray-700 font-medium outline-none w-full text-center"
                        value={filters.room_number}
                        onChange={(e) => handleFilterChange('room_number', e.target.value)}
                    >
                        <option value="">All Rooms</option>
                        {uniqueRoomNumbers.map(r => (
                            <option key={r} value={r}>Room {r}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Room Cards */}
            <div className="space-y-4">
                {loading ? (
                    <div className="text-center py-10 text-gray-500">Loading assigned rooms...</div>
                ) : rooms.length === 0 ? (
                    <div className="text-center py-20 bg-gray-50 rounded-lg">
                        <p className="text-gray-500">No rooms found. Add a room type to auto-generate rooms.</p>
                    </div>
                ) : (
                    rooms.map(room => (
                        <div
                            key={room.id}
                            className="bg-[#eff4ff] rounded-lg p-6 flex flex-col md:flex-row justify-between items-start shadow-sm"
                        >
                            {/* Left */}
                            <div className="space-y-3 flex-1">
                                <div className="text-lg font-medium text-gray-800">
                                    Room No.: <span className="font-bold">{room.room_number}</span>
                                </div>

                                <div className="text-gray-700">
                                    Assigned to :{' '}
                                    {room.allocated_students.length > 0 ? (
                                        <ul className="inline-block ml-1">
                                            {room.allocated_students.map((name, i) => (
                                                <li key={i} className="inline font-medium text-gray-900">
                                                    {i > 0 && ',  '}{name}
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <span className="text-gray-400 italic">None</span>
                                    )}
                                </div>

                                <div className="text-gray-700">
                                    Hostel :{' '}
                                    <span className="font-medium text-gray-900">{room.hostel_name}</span>
                                </div>
                            </div>

                            {/* Right */}
                            <div className="space-y-3 flex-1 md:text-right mt-4 md:mt-0">
                                <div className="text-gray-800 font-medium">
                                    Type : {room.type_name}
                                </div>

                                <div className="text-gray-800">
                                    Capacity :{' '}
                                    <span className="font-bold">{room.capacity}</span>
                                    <span className="text-gray-500 text-sm ml-1">beds</span>
                                </div>

                                <div className="text-gray-800">
                                    Occupied :{' '}
                                    <span className="font-bold">{room.occupied_count}</span>
                                    {' / '}
                                    <span className="font-bold">{room.capacity}</span>
                                </div>

                                <div className="text-gray-800">
                                    Vacancy :{' '}
                                    <span className={`font-bold ${room.vacancy === 0 ? 'text-red-500' : 'text-green-600'}`}>
                                        {room.vacancy}
                                    </span>
                                </div>

                                <div className="text-gray-800">
                                    Floor : <span className="font-bold">{room.floor}</span>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
