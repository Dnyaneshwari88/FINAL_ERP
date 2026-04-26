import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Home, FileText, Package, Building, CheckSquare, BarChart3, Wrench,
  AlertCircle, Menu, X, Bell, User, ChevronDown, LogOut
} from 'lucide-react';

interface MenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
}

interface TabItem {
  id: string;
  label: string;
}

interface DashboardContextType {
  showTabs: boolean;
  setShowTabs: (show: boolean) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  tabs: TabItem[];
  setTabs: (tabs: TabItem[]) => void;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within DashboardLayout');
  }
  return context;
};

const Sidebar = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeItem, setActiveItem] = useState<string>('dashboard');

  // Choose menu based on route prefix (admin vs student)
  const isStudent = location.pathname.startsWith('/student');

  const adminMenu: MenuItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <Home size={20} />, path: '/admin/dashboard' },
    { id: 'admission', label: 'Admission', icon: <FileText size={20} />, path: '/admin/admission' },
    { id: 'inventory', label: 'Inventory', icon: <Package size={20} />, path: '/admin/inventory' },
    { id: 'rooms', label: 'Rooms', icon: <Building size={20} />, path: '/admin/rooms' },
    { id: 'attendance', label: 'Attendance', icon: <CheckSquare size={20} />, path: '/admin/attendance' },
    { id: 'audit', label: 'Audit', icon: <BarChart3 size={20} />, path: '/admin/audit' },
    { id: 'maintenance', label: 'Maintenance', icon: <Wrench size={20} />, path: '/admin/maintenance' },
    { id: 'complaints', label: 'Complaints', icon: <AlertCircle size={20} />, path: '/admin/complaints' },
  ];

  const studentMenu: MenuItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <Home size={20} />, path: '/student/dashboard' },
    { id: 'application', label: 'Application', icon: <FileText size={20} />, path: '/student/application' },
    { id: 'rooms', label: 'Rooms', icon: <Building size={20} />, path: '/student/rooms' },
    { id: 'leave', label: 'Leave', icon: <CheckSquare size={20} />, path: '/student/leave' },
    { id: 'complaints', label: 'Complaints', icon: <AlertCircle size={20} />, path: '/student/complaints' },
    { id: 'housekeeping', label: 'Housekeeping', icon: <Wrench size={20} />, path: '/student/housekeeping' },
  ];

  const menuItems = isStudent ? studentMenu : adminMenu;

  useEffect(() => {
    const currentPath = location.pathname;
    const currentItem = menuItems.find(item => item.path === currentPath);
    if (currentItem) setActiveItem(currentItem.id);
    else setActiveItem('');
  }, [location.pathname]);

  const handleNavigation = (item: MenuItem) => {
    navigate(item.path);
    onClose();
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`
        fixed top-0 left-0 h-full bg-white border-r border-gray-200 z-50
        transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static
        w-64
      `}>
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo.png"
              alt="MM Hostel Logo"
              className="w-10 h-7 object-contain"
            />
            <span className="text-xl font-semibold text-gray-800">MM Hostel</span>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden text-gray-600 hover:text-gray-800"
          >
            <X size={24} />
          </button>
        </div>

        <nav className="p-4">
          <span className="text-xs font-semibold text-gray-400 uppercase mb-2 block">MENU</span>
          <ul className="space-y-1">
            {menuItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => handleNavigation(item)}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                    transition-all duration-200
                    ${activeItem === item.id
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-700 hover:bg-gray-100'
                    }
                  `}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
};

// ------------------ Top Navbar ------------------
const TopNavbar = ({ onMenuClick }: { onMenuClick: () => void }) => {
  const { showTabs, activeTab, setActiveTab, tabs } = useDashboard();
  const location = useLocation();
  const navigate = useNavigate();
  const isStudent = location.pathname.startsWith('/student');

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    setDropdownOpen(false);
    // Clear auth state from localStorage and redirect
    localStorage.clear();
    sessionStorage.clear();
    navigate('/auth/login');
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
      <div className="flex items-center justify-between px-3 sm:px-4 md:px-6 py-3">
        {/* Left Section - Menu button and Tabs */}
        <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
          <button
            onClick={onMenuClick}
            className="lg:hidden text-gray-600 hover:text-gray-800 flex-shrink-0"
          >
            <Menu size={24} />
          </button>

          {/* Tabs - Only show if enabled, scrollable on mobile */}
          {showTabs && tabs.length > 0 && (
            <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto scrollbar-hide min-w-0 flex-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex-shrink-0 px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200
                    ${activeTab === tab.id
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                    }
                  `}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Section - Date, Bell, Admin */}
        <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
          <span className="text-sm text-gray-600 hidden md:block">
            {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>

          <button className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <Bell size={20} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          {/* Admin Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <User size={20} />
              <span className="text-sm font-medium hidden sm:block">
                {isStudent ? 'Student' : 'Admin'}
              </span>
              <ChevronDown
                size={14}
                className={`text-gray-500 transition-transform duration-200 ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-gray-200 z-50">
                {/* Header */}
                <div className="px-4 py-3 border-b border-gray-100">
                  <p className="text-xs text-gray-400">Signed in as</p>
                  <p className="text-sm font-semibold text-gray-800 mt-0.5">
                    {isStudent ? 'Student' : 'Administrator'}
                  </p>
                </div>

                {/* Log Out */}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors rounded-b-xl"
                >
                  <LogOut size={16} />
                  Log Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};


// ------------------ Dashboard Layout ------------------

const DashboardLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showTabs, setShowTabs] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('');
  const [tabs, setTabs] = useState<TabItem[]>([]);

  return (
    <DashboardContext.Provider value={{ showTabs, setShowTabs, activeTab, setActiveTab, tabs, setTabs }}>
      <div className="flex h-screen bg-gray-50 overflow-hidden">
        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

        <div className="flex-1 flex flex-col overflow-hidden">
          <TopNavbar onMenuClick={() => setIsSidebarOpen(true)} />

          <main className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </DashboardContext.Provider>
  );
};

export default DashboardLayout;