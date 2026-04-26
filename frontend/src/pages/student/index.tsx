import React, { useState } from 'react';
import Dashboard from './Dashboard';
import EditProfile from './EditProfile';

const StudentDashboardContainer: React.FC = () => {
  const [currentView, setCurrentView] = useState<'dashboard' | 'editProfile'>('dashboard');

  return (
    <>
      {currentView === 'dashboard' && (
        <Dashboard onEditProfile={() => setCurrentView('editProfile')} />
      )}
      {currentView === 'editProfile' && (
        <EditProfile onCancel={() => setCurrentView('dashboard')} />
      )}
    </>
  );
};

export default StudentDashboardContainer;
