// ============================================
// FILE: frontend/src/pages/admin/Users.tsx
// Main Users/Roles page with role cards
// ============================================

import { useState } from 'react';
import DashboardLayout from '@/layout/DashboardLayout';
import { Users as UsersIcon, Shield } from 'lucide-react';

export default function Users() {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const roles = [
    {
      id: 'rector',
      name: 'RECTOR',
      icon: UsersIcon,
      color: 'border-blue-500 hover:bg-blue-50',
    },
    {
      id: 'admin',
      name: 'ADMIN',
      icon: Shield,
      color: 'border-purple-500 hover:bg-purple-50',
    },
  ];

  if (selectedRole === 'rector') {
    return <RectorsList onBack={() => setSelectedRole(null)} />;
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-800">Users</h1>

        {/* Roles Section */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <UsersIcon size={20} />
            <h2 className="text-lg font-semibold">Roles</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {roles.map((role) => {
              const Icon = role.icon;
              return (
                <button
                  key={role.id}
                  onClick={() => setSelectedRole(role.id)}
                  className={`
                    p-8 border-2 rounded-lg transition-all duration-200
                    ${role.color} cursor-pointer
                  `}
                >
                  <div className="flex flex-col items-center gap-3">
                    <Icon size={32} className="text-gray-700" />
                    <span className="text-xl font-semibold text-gray-800">
                      {role.name}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

// ============================================
// Rectors List Component
// ============================================

function RectorsList({ onBack }: { onBack: () => void }) {
  const [selectedRector, setSelectedRector] = useState<any>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Mock data - replace with API call
  const rectors = [
    {
      id: 1,
      srNo: 1,
      name: 'Kaushal Jaiswal',
      contact: '9620241583',
      assignedTo: 'Hostel 1',
      designation: 'RECTOR',
      email: 'rector1@gmail.com',
      address: 'Pune, Maharashtra 411052',
      dateAdded: '25 October 2025',
      hostelAllotted: 'Hostel 1',
    },
    {
      id: 2,
      srNo: 2,
      name: 'Natasha Snehnare',
      contact: '9422672872',
      assignedTo: 'Hostel 2',
      designation: 'RECTOR',
      email: 'rector@gmail.com',
      address: 'Pune, Maharashtra',
      dateAdded: '20 October 2025',
      hostelAllotted: 'Hostel 2',
    },
  ];

  if (showAddForm) {
    return (
      <AddRectorForm
        onBack={() => setShowAddForm(false)}
        onSave={(data) => {
          console.log('New rector:', data);
          setShowAddForm(false);
        }}
      />
    );
  }

  if (selectedRector) {
    return (
      <RectorDetail
        rector={selectedRector}
        onBack={() => setSelectedRector(null)}
        onEdit={() => console.log('Edit rector')}
        onDelete={() => {
          console.log('Delete rector');
          setSelectedRector(null);
        }}
      />
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header with Back Button */}
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="text-gray-600 hover:text-gray-900"
          >
            ← Back
          </button>
          <div className="flex items-center gap-2">
            <UsersIcon size={20} />
            <h2 className="text-lg font-semibold">Roles</h2>
          </div>
        </div>

        {/* List of Rectors Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold">≡</span>
              <h3 className="text-lg font-semibold">List of Rectors</h3>
            </div>
          </div>

          {/* Search Bar and Actions */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                🔍
              </button>
            </div>
            <button className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors">
              ⋮
            </button>
            <button
              onClick={() => setShowAddForm(true)}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
            >
              Add +
            </button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-blue-50 border-b border-blue-200">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                    SR NO
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                    NAME
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                    CONTACT
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                    ASSIGNED TO
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                    DESIGNATION
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                    EMAIL
                  </th>
                </tr>
              </thead>
              <tbody>
                {rectors
                  .filter((r) =>
                    r.name.toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .map((rector) => (
                    <tr
                      key={rector.id}
                      onClick={() => setSelectedRector(rector)}
                      className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {rector.srNo}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 font-medium">
                        {rector.name}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {rector.contact}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {rector.assignedTo}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {rector.designation}
                      </td>
                      <td className="px-4 py-3 text-sm text-blue-600">
                        {rector.email}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

// ============================================
// Rector Detail Component
// ============================================

function RectorDetail({
  rector,
  onBack,
  onEdit,
  onDelete,
}: {
  rector: any;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="text-gray-600 hover:text-gray-900">
            ← Back
          </button>
          <h2 className="text-lg font-semibold">Rector Information</h2>
        </div>

        {/* Information Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex justify-between items-start mb-6">
            <h3 className="text-lg font-semibold">General</h3>
            <div className="flex gap-2">
              <button
                onClick={onEdit}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
              >
                Edit ✏️
              </button>
              <button
                onClick={onDelete}
                className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              >
                🗑️
              </button>
            </div>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-sm text-gray-500">Id</label>
              <p className="text-gray-900 font-medium">{rector.id}</p>
            </div>

            <div>
              <label className="text-sm text-gray-500">Name</label>
              <p className="text-gray-900 font-medium">{rector.name}</p>
            </div>

            <div>
              <label className="text-sm text-gray-500">Contact</label>
              <p className="text-gray-900 font-medium">{rector.contact}</p>
            </div>

            <div>
              <label className="text-sm text-gray-500">Email</label>
              <p className="text-gray-900 font-medium">{rector.email}</p>
            </div>

            <div className="md:col-span-2">
              <label className="text-sm text-gray-500">Address</label>
              <p className="text-gray-900 font-medium">{rector.address}</p>
            </div>

            <div>
              <label className="text-sm text-gray-500">Role</label>
              <p className="text-gray-900 font-medium">{rector.designation}</p>
            </div>

            <div>
              <label className="text-sm text-gray-500">Date Added</label>
              <p className="text-gray-900 font-medium">{rector.dateAdded}</p>
            </div>
          </div>

          {/* Hostel Allotted */}
          <div className="mt-6">
            <label className="text-sm text-gray-500 block mb-2">
              Hostel Allotted
            </label>
            <span className="inline-block px-4 py-2 bg-gray-100 text-gray-700 rounded-lg border border-gray-300">
              {rector.hostelAllotted}
            </span>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

// ============================================
// Add Rector Form Component
// ============================================

function AddRectorForm({
  onBack,
  onSave,
}: {
  onBack: () => void;
  onSave: (data: any) => void;
}) {
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    address: '',
    contact: '',
    email: '',
    dateOfJoining: '',
    role: '',
    hostel: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="text-gray-600 hover:text-gray-900">
            ← Back
          </button>
          <h2 className="text-lg font-semibold">Add Rector</h2>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 max-w-2xl"
        >
          <div className="space-y-4">
            {/* ID and Name */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ID
                </label>
                <input
                  type="text"
                  value={formData.id}
                  onChange={(e) =>
                    setFormData({ ...formData, id: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Address */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address
              </label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Contact and Email */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact
                </label>
                <input
                  type="tel"
                  value={formData.contact}
                  onChange={(e) =>
                    setFormData({ ...formData, contact: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Date of Joining */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date Of Joining
              </label>
              <input
                type="date"
                value={formData.dateOfJoining}
                onChange={(e) =>
                  setFormData({ ...formData, dateOfJoining: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Search & Select Role */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Search & Select Role
              </label>
              <input
                type="text"
                placeholder="Search"
                value={formData.role}
                onChange={(e) =>
                  setFormData({ ...formData, role: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Select Hostel */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Select Hostel
              </label>
              <input
                type="text"
                placeholder="Search"
                value={formData.hostel}
                onChange={(e) =>
                  setFormData({ ...formData, hostel: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Add
              </button>
              <button
                type="button"
                onClick={onBack}
                className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}