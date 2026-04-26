import { useState } from 'react';
import { Search } from 'lucide-react';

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

interface RectorListProps {
  onViewDetail: (rector: Rector) => void;
  onAdd: () => void;
}

export default function RectorList({ onViewDetail, onAdd }: RectorListProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // Mock data - replace with API call later
  const rectors: Rector[] = [
    {
      id: 2987289,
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
      id: 2987290,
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

  const filteredRectors = rectors.filter((rector) =>
    rector.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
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
            className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
        </div>
        <button className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors">
          <span className="text-xl">⋮</span>
        </button>
        <button
          onClick={onAdd}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
        >
          Add <span className="text-xl">+</span>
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
            {filteredRectors.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-gray-500"
                >
                  No rectors found
                </td>
              </tr>
            ) : (
              filteredRectors.map((rector) => (
                <tr
                  key={rector.id}
                  onClick={() => onViewDetail(rector)}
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
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}