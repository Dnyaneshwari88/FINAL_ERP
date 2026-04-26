import { useState } from 'react';
import { Search } from 'lucide-react';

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

interface AdminListProps {
  onViewDetail: (admin: Admin) => void;
  onAdd: () => void;
}

export default function AdminList({ onViewDetail, onAdd }: AdminListProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // Mock data - replace with API call later
  const admins: Admin[] = [
    {
      id: 3001234,
      srNo: 1,
      name: 'Rahul Sharma',
      contact: '9876543210',
      email: 'admin1@mmcoe.com',
      address: 'Pune, Maharashtra 411001',
      designation: 'ADMIN',
      dateAdded: '15 January 2025',
      permissions: ['user_management', 'hostel_management', 'reports'],
    },
    {
      id: 3001235,
      srNo: 2,
      name: 'Priya Desai',
      contact: '9123456789',
      email: 'admin2@mmcoe.com',
      address: 'Pune, Maharashtra 411002',
      designation: 'ADMIN',
      dateAdded: '10 January 2025',
      permissions: ['user_management', 'fee_management'],
    },
  ];

  const filteredAdmins = admins.filter((admin) =>
    admin.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-lg font-semibold">≡</span>
          <h3 className="text-lg font-semibold">List of Admins</h3>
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
            className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
        </div>
        <button className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors">
          <span className="text-xl">⋮</span>
        </button>
        <button
          onClick={onAdd}
          className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors flex items-center gap-2"
        >
          Add <span className="text-xl">+</span>
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-purple-50 border-b border-purple-200">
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
                EMAIL
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                DESIGNATION
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                PERMISSIONS
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredAdmins.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-gray-500"
                >
                  No admins found
                </td>
              </tr>
            ) : (
              filteredAdmins.map((admin) => (
                <tr
                  key={admin.id}
                  onClick={() => onViewDetail(admin)}
                  className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {admin.srNo}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900 font-medium">
                    {admin.name}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {admin.contact}
                  </td>
                  <td className="px-4 py-3 text-sm text-purple-600">
                    {admin.email}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {admin.designation}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    <div className="flex gap-1 flex-wrap">
                      {admin.permissions.slice(0, 2).map((perm, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded"
                        >
                          {perm.replace('_', ' ')}
                        </span>
                      ))}
                      {admin.permissions.length > 2 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                          +{admin.permissions.length - 2}
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}