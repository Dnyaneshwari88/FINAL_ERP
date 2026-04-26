import { useEffect } from 'react';
import { useDashboard } from '@/layout/DashboardLayout';
import Occupancy from './Occupancy';
import RoomDetails from './RoomDetails';
import Assigned from './Assigned';

export default function Rooms() {
  const { setShowTabs, activeTab, setTabs, setActiveTab } = useDashboard();

  useEffect(() => {
    const roomTabs = [
      { id: 'occupancy', label: 'Occupancy' },
      { id: 'room-details', label: 'Room Details' },
      { id: 'assigned', label: 'Assigned' },
    ];

    setTabs(roomTabs);
    setShowTabs(true);

    // Only set default if not already on avalid tab (e.g. returning from detail page)
    // However, since we unmount, activeTab might be reset by DashboardLayout or preserved.
    // DashboardLayout likely preserves it if we don't clear it. 
    // But we clearing tabs on unmount.
    // Let's rely on checking if activeTab is already one of ours.
    // Actually, when we navigate back, this component remounts. 
    // If DashboardLayout state persists, activeTab might be 'room-details'.
    // We should only force 'occupancy' if activeTab is not relevant.

    if (!['occupancy', 'room-details', 'assigned'].includes(activeTab)) {
      setActiveTab('occupancy');
    }

    return () => {
      setShowTabs(false);
      // setTabs([]); // Commenting this out might help, but let's stick to logic above
    };
  }, [activeTab]);

  return (
    <div className="w-full">
      {activeTab === 'occupancy' && <Occupancy />}
      {activeTab === 'room-details' && <RoomDetails />}
      {activeTab === 'assigned' && <Assigned />}
    </div>
  );
}