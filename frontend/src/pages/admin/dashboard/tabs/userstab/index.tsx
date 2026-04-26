import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import RoleSelection from './RoleSelection';
import RectorList from './RectorList';
import RectorDetail from './RectorDetail';
import AddRectorForm from './AddRectorForm';
import AdminList from './AdminList';
import AdminDetail from './AdminDetail';
import AddAdminForm from './AddAdminForm';

type View = 
  | 'roles' 
  | 'rector-list' 
  | 'rector-detail' 
  | 'add-rector'
  | 'admin-list'
  | 'admin-detail'
  | 'add-admin';

interface Rector {
  id: number;
  srNo: number;
  name: string;
  contact: string;
  assignedTo: string;
  designation: string;
  email: string;
  address: string;
  dateAdded: string;
  hostelAllotted: string;
}

interface Admin {
  id: number;
  srNo: number;
  name: string;
  contact: string;
  email: string;
  address: string;
  designation: string;
  dateAdded: string;
  permissions: string[];
}

export default function UsersTab() {
  const [currentView, setCurrentView] = useState<View>('roles');
  const [selectedRector, setSelectedRector] = useState<Rector | null>(null);
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);

  // Breadcrumb component
  const Breadcrumb = () => {
    const paths: { label: string; onClick: () => void }[] = [
      { label: 'Users', onClick: () => setCurrentView('roles') },
    ];

    // Rector breadcrumbs
    if (currentView === 'rector-list' || currentView === 'rector-detail' || currentView === 'add-rector') {
      paths.push({ 
        label: 'Rector List', 
        onClick: () => setCurrentView('rector-list') 
      });
    }

    if (currentView === 'rector-detail' && selectedRector) {
      paths.push({ 
        label: selectedRector.name, 
        onClick: () => {} 
      });
    }

    if (currentView === 'add-rector') {
      paths.push({ 
        label: 'Add Rector', 
        onClick: () => {} 
      });
    }

    // Admin breadcrumbs
    if (currentView === 'admin-list' || currentView === 'admin-detail' || currentView === 'add-admin') {
      paths.push({ 
        label: 'Admin List', 
        onClick: () => setCurrentView('admin-list') 
      });
    }

    if (currentView === 'admin-detail' && selectedAdmin) {
      paths.push({ 
        label: selectedAdmin.name, 
        onClick: () => {} 
      });
    }

    if (currentView === 'add-admin') {
      paths.push({ 
        label: 'Add Admin', 
        onClick: () => {} 
      });
    }

    return (
      <div className="flex items-center gap-2 text-sm text-gray-600 mb-6">
        {paths.map((path, index) => (
          <div key={index} className="flex items-center gap-2">
            {index > 0 && <ChevronRight size={16} />}
            <button
              onClick={path.onClick}
              className={`hover:text-blue-600 transition-colors ${
                index === paths.length - 1 
                  ? 'text-gray-900 font-medium cursor-default' 
                  : 'cursor-pointer'
              }`}
            >
              {path.label}
            </button>
          </div>
        ))}
      </div>
    );
  };

  // Render current view
  const renderView = () => {
    switch (currentView) {
      case 'roles':
        return (
          <RoleSelection 
            onSelectRole={(roleId) => {
              if (roleId === 'rector') {
                setCurrentView('rector-list');
              } else if (roleId === 'admin') {
                setCurrentView('admin-list');
              }
            }} 
          />
        );

      // Rector views
      case 'rector-list':
        return (
          <RectorList
            onViewDetail={(rector) => {
              setSelectedRector(rector);
              setCurrentView('rector-detail');
            }}
            onAdd={() => setCurrentView('add-rector')}
          />
        );

      case 'rector-detail':
        return selectedRector ? (
          <RectorDetail
            rector={selectedRector}
            onEdit={() => {
              console.log('Edit rector:', selectedRector);
              // TODO: Implement edit functionality
            }}
            onDelete={() => {
              console.log('Delete rector:', selectedRector);
              // TODO: Call API to delete
              setCurrentView('rector-list');
            }}
          />
        ) : null;

      case 'add-rector':
        return (
          <AddRectorForm
            onCancel={() => setCurrentView('rector-list')}
            onSave={(data) => {
              console.log('New rector:', data);
              // TODO: Call API to save
              setCurrentView('rector-list');
            }}
          />
        );

      // Admin views
      case 'admin-list':
        return (
          <AdminList
            onViewDetail={(admin) => {
              setSelectedAdmin(admin);
              setCurrentView('admin-detail');
            }}
            onAdd={() => setCurrentView('add-admin')}
          />
        );

      case 'admin-detail':
        return selectedAdmin ? (
          <AdminDetail
            admin={selectedAdmin}
            onEdit={() => {
              console.log('Edit admin:', selectedAdmin);
              // TODO: Implement edit functionality
            }}
            onDelete={() => {
              console.log('Delete admin:', selectedAdmin);
              // TODO: Call API to delete
              setCurrentView('admin-list');
            }}
          />
        ) : null;

      case 'add-admin':
        return (
          <AddAdminForm
            onCancel={() => setCurrentView('admin-list')}
            onSave={(data) => {
              console.log('New admin:', data);
              // TODO: Call API to save
              setCurrentView('admin-list');
            }}
          />
        );

      default:
        return <RoleSelection onSelectRole={() => {}} />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation */}
      {currentView !== 'roles' && <Breadcrumb />}
      
      {/* Current View */}
      {renderView()}
    </div>
  );
}