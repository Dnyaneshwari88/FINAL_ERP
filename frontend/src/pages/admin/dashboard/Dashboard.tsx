import { useEffect } from 'react';
import { useDashboard } from '@/layout/DashboardLayout';
import Analysis from './tabs/Analysis';
import UsersTab from './tabs/userstab';
import Students from './tabs/Students';
import Notice from './tabs/Notice';

export default function AdminDashboard() {
  const { setShowTabs, activeTab, setActiveTab, setTabs } = useDashboard();

  // Define tabs
  const tabs = [
    { id: 'analysis', label: 'Analysis' },
    { id: 'students', label: 'Students' },
    { id: 'notice', label: 'Notice' },
    { id: 'users', label: 'Users' },
  ];

  // Initialize tabs on mount
  useEffect(() => {
    setShowTabs(true);
    setTabs(tabs);
    setActiveTab('analysis');

    // Cleanup: hide tabs when component unmounts
    return () => {
      setShowTabs(false);
      setTabs([]);
    };
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'analysis':
        return <Analysis />;

      case 'students':
        return <Students />;

      case 'notice':
        return <Notice />;

      case 'users':
        return <UsersTab />;

      default:
        return <Analysis />;
    }
  };

  return (
    <div className="w-full">
      {renderContent()}
    </div>
  );
}