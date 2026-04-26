import React, { useEffect, useState } from 'react';
import { User } from 'lucide-react';
import { getMyRoomInfo, StudentRoomInfo } from '@/services/hostelService';

const StudentRoomsPage: React.FC = () => {
    const [roomInfo, setRoomInfo] = useState<StudentRoomInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        getMyRoomInfo()
            .then(setRoomInfo)
            .catch(() => setError('No room has been assigned yet.'))
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="p-6 text-center text-gray-500">Loading room details...</div>
        );
    }

    if (error || !roomInfo) {
        return (
            <div className="p-8 text-center max-w-2xl mx-auto space-y-4">
                <div className="text-gray-400 text-5xl mb-4">🏠</div>
                <h2 className="text-xl font-semibold text-gray-700">No Room Assigned Yet</h2>
                <p className="text-gray-500">
                    Your hostel room allocation is currently pending or you haven't applied yet. 
                    Please check your application status in the dashboard or fill out the application form if you haven't already.
                </p>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-6 max-w-7xl mx-auto">
            <div className="flex items-center mb-4 md:mb-6">
                <User className="w-5 h-5 md:w-6 md:h-6 mr-2 text-gray-700" />
                <h1 className="text-xl md:text-2xl font-semibold">Student Personal Details :</h1>
            </div>

            {/* Student + Room Details Card */}
            <div className="bg-gray-50 rounded-lg p-4 md:p-6 mb-4 md:mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-x-16 md:gap-y-4">
                    <DetailRow label="Student Name" value={roomInfo.name} />
                    <DetailRow label="Student ID"   value={roomInfo.student_id} />
                    <DetailRow label="Course"       value={roomInfo.department} />
                    <DetailRow label="Mobile NO"    value={roomInfo.contact} />
                    <DetailRow label="Year"         value={roomInfo.year} />
                    <DetailRow label="Bed No"       value={String(roomInfo.bed_number)} />
                    <DetailRow label="Floor"        value={String(roomInfo.floor)} />
                    <DetailRow label="Room NO"      value={roomInfo.room_number} />
                    <DetailRow label="Hostel"       value={roomInfo.hostel_name} />
                    <DetailRow label="Room Type"    value={roomInfo.room_type} />
                </div>
            </div>

            {/* Roommates Table */}
            <div className="bg-white rounded-lg shadow-sm p-4 md:p-6">
                <h2 className="text-lg md:text-xl font-semibold mb-4 md:mb-6">Roommates Details :</h2>
                <div className="overflow-x-auto -mx-4 md:mx-0">
                    <div className="inline-block min-w-full align-middle px-4 md:px-0">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-blue-50 text-gray-700 uppercase text-xs md:text-sm">
                                    <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">SR NO</th>
                                    <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">STUDENT NAME</th>
                                    <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">STUDENT ID</th>
                                    <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">COURSE</th>
                                    <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">YEAR</th>
                                    <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">MOBILE NO</th>
                                    <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">BED NO</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white">
                                {roomInfo.roommates.length > 0 ? (
                                    roomInfo.roommates.map((rm, index) => (
                                        <tr key={index} className="border-t border-gray-200">
                                            <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base">{index + 1}</td>
                                            <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base whitespace-nowrap">{rm.name}</td>
                                            <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base">{rm.student_id}</td>
                                            <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base whitespace-nowrap">{rm.department}</td>
                                            <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base">{rm.year}</td>
                                            <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base">{rm.contact}</td>
                                            <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base">{rm.bed_number}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr className="border-t border-gray-200">
                                        <td colSpan={7} className="text-center py-8 md:py-12 text-gray-500 text-sm md:text-base">
                                            No roommates assigned yet
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

const DetailRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
    <div className="flex flex-wrap">
        <span className="font-medium text-gray-700 min-w-[100px] md:min-w-[140px]">{label}</span>
        <span className="mx-2 md:mx-3">:</span>
        <span className="text-gray-900">{value || '-'}</span>
    </div>
);

export default StudentRoomsPage;
