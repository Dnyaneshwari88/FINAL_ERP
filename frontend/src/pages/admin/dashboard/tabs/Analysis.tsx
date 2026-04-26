import React, { useState, useEffect } from 'react';
import { ExternalLink, Building2, Users, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { getAllHostels } from '@/services/hostelService';

// Types
interface HostelOccupancy {
  id: number;
  name: string;
  totalRooms: number;
  occupiedRooms: number;
  percentage: number;
  color: string;
}

interface SeatMatrix {
  year: string;
  totalSeats: number;
}

interface ComplaintsStats {
  total: number;
  resolved: number;
  open: number;
}

// Circular Progress Component
const CircularProgress = ({
  percentage,
  color,
  size = 160
}: {
  percentage: number;
  color: string;
  size?: number;
}) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setProgress(percentage), 100);
    return () => clearTimeout(timer);
  }, [percentage]);

  const radius = (size - 24) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#f3f4f6"
          strokeWidth="12"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{
            transition: 'stroke-dashoffset 1.5s ease-in-out',
          }}
        />
      </svg>
      {/* Percentage text */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-3xl font-bold text-gray-800">{Math.round(progress)}%</span>
      </div>
    </div>
  );
};

// Empty State Component
const EmptyState = ({
  icon: Icon,
  message
}: {
  icon: React.ElementType;
  message: string;
}) => (
  <div className="flex flex-col items-center justify-center py-12 text-gray-400">
    <Icon size={48} strokeWidth={1.5} />
    <p className="mt-3 text-sm">{message}</p>
  </div>
);

// Main Dashboard Analysis Component
export default function DashboardAnalysis() {
  const [loading, setLoading] = useState(true);

  // Replace mocks with real data
  const [hostels, setHostels] = useState<HostelOccupancy[]>([]);

  const [seatMatrix] = useState<SeatMatrix[]>([
    { year: 'FE', totalSeats: 50 },
    { year: 'SE', totalSeats: 50 },
    { year: 'TE', totalSeats: 50 },
    { year: 'BE', totalSeats: 50 },
  ]);

  const [complaints, setComplaints] = useState<ComplaintsStats>({
    total: 0,
    resolved: 0,
    open: 0,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch Hostels
        const hostelData = await getAllHostels();
        // Create a safe array
        const validHostelData = Array.isArray(hostelData) ? hostelData : [];

        // Map to HostelOccupancy
        const mappedHostels = validHostelData.map((h: any, index: number) => {
          // ... (rest of mapping logic)
          const total = (h.occupied || 0) + (h.vacant || 0);
          const percentage = total > 0 ? ((h.occupied || 0) / total) * 100 : 0;

          // Dynamic color based on percentage
          let color = "#10B981"; // Green (Low occupancy: < 50%)
          if (percentage >= 50 && percentage <= 85) color = "#F59E0B"; // Yellow (Medium: 50-85%)
          if (percentage > 85) color = "#EF4444"; // Red (High: > 85%)

          return {
            id: h.id,
            name: h.name,
            totalRooms: h.total_rooms || 0,
            occupiedRooms: h.occupied || 0,
            percentage: Math.round(percentage),
            color: color
          };
        });
        setHostels(mappedHostels);

        // Fetch Complaints (Keep existing logic)
        console.log('DEBUG: Fetching complaint stats...');
        const response = await api.get('/complaints/stats');
        // ... (rest of complaint logic)
        if (response.data.payload) {
          const stats = response.data.payload;
          setComplaints({
            total: Number(stats.total) || 0,
            resolved: parseInt(stats.resolved) || 0,
            open: parseInt(stats.open) || 0,
          });
        }
      } catch (error: any) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const navigate = useNavigate();

  const handleHostelClick = (hostelId: number) => {
    // Navigate to Rooms -> Occupancy tab and highlight the hostel
    navigate(`/admin/rooms`, { state: { highlightHostelId: hostelId, tab: 'occupancy' } });
  };

  const handleSeatMatrixClick = () => {
    navigate('/admin/admission');
  };

  const handleComplaintsClick = () => {
    navigate('/admin/complaints');
  };

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-64 bg-gray-200 rounded-lg"></div>
        <div className="h-32 bg-gray-200 rounded-lg"></div>
        <div className="h-48 bg-gray-200 rounded-lg"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 p-3 sm:p-4 md:p-6">
      {/* Occupancy Section */}
      <section>
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Occupancy</h2>

        {hostels.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <EmptyState icon={Building2} message="No hostels added yet" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {hostels.map((hostel) => (
              <div
                key={hostel.id}
                onClick={() => handleHostelClick(hostel.id)}
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-800">{hostel.name}</h3>
                  <ExternalLink
                    size={18}
                    className="text-gray-400 group-hover:text-blue-500 transition-colors"
                  />
                </div>

                <div className="flex justify-center">
                  <CircularProgress
                    percentage={hostel.percentage}
                    color={hostel.color}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Seat Matrix Section */}
      <section>
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Seat matrix</h2>

        {seatMatrix.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <EmptyState icon={Users} message="No seat data available" />
          </div>
        ) : (
          <div
            onClick={handleSeatMatrixClick}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {seatMatrix.map((seat) => (
                <div key={seat.year} className="text-center">
                  <div className="text-sm font-medium text-gray-500 mb-2">{seat.year}</div>
                  <div className="text-4xl font-bold text-gray-800">{seat.totalSeats}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Complaints Section */}
      <section>
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Complaints</h2>

        {complaints.total === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <EmptyState icon={AlertCircle} message="No complaints registered" />
          </div>
        ) : (
          <div
            onClick={handleComplaintsClick}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="space-y-6">
              {/* Visual Bar */}
              <div className="flex h-24 rounded-lg overflow-hidden">
                <div
                  className="bg-blue-500 flex items-center justify-center text-white font-semibold transition-all duration-1000"
                  style={{
                    width: `${(complaints.resolved / complaints.total) * 100}%`
                  }}
                >
                  {complaints.resolved > 0 && complaints.resolved}
                </div>
                <div
                  className="bg-blue-300 flex items-center justify-center text-white font-semibold transition-all duration-1000"
                  style={{
                    width: `${(complaints.open / complaints.total) * 100}%`
                  }}
                >
                  {complaints.open > 0 && complaints.open}
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-sm font-medium text-gray-500 mb-1">Total Complaints</div>
                  <div className="text-2xl font-bold text-gray-800">{complaints.total}</div>
                </div>
                <div className="text-center">
                  <div className="text-sm font-medium text-gray-500 mb-1">Resolved</div>
                  <div className="text-2xl font-bold text-blue-600">{complaints.resolved}</div>
                </div>
                <div className="text-center">
                  <div className="text-sm font-medium text-gray-500 mb-1">Open</div>
                  <div className="text-2xl font-bold text-red-600">{complaints.open}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}