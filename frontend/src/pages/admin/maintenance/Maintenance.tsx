import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDashboard } from "@/layout/DashboardLayout";
import Expenditure from "./Expenditure";
import Housekeeping from "./Housekeeping";

export default function Maintenance() {
  const { setShowTabs, activeTab, setActiveTab, setTabs } = useDashboard();
  const location = useLocation();
  const navigate = useNavigate();

  const maintenanceTabs = [
    { id: 'expenditure', label: 'Expenditure' },
    { id: 'housekeeping', label: 'HouseKeeping Records' },
  ];

  useEffect(() => {
    // Enable tabs in the header
    setShowTabs(true);
    setTabs(maintenanceTabs);

    // Sync active tab with URL path
    if (location.pathname.includes('/housekeeping')) {
      setActiveTab('housekeeping');
    } else {
      setActiveTab('expenditure');
    }

    // Cleanup when component unmounts
    return () => {
      setShowTabs(false);
      setTabs([]);
    };
  }, [location.pathname]);

  // Handle tab navigation when activeTab changes
  useEffect(() => {
    const currentPath = location.pathname;

    // Navigate based on activeTab if it doesn't match current path
    if (activeTab === 'expenditure' && !currentPath.endsWith('/maintenance')) {
      navigate('/admin/maintenance');
    } else if (activeTab === 'housekeeping' && !currentPath.includes('/housekeeping')) {
      navigate('/admin/maintenance/housekeeping');
    }
  }, [activeTab]);

  const renderContent = () => {
    // Render based on path for reliability
    if (location.pathname.includes('/housekeeping')) return <Housekeeping />;
    return <Expenditure />;
  };

  return (
    <div className="w-full">
      {renderContent()}
    </div>
  );
}
