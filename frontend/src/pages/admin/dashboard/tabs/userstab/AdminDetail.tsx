import { Pencil, Trash2 } from 'lucide-react';

interface Admin {
  id: number;
  name: string;
  contact: string;
  email: string;
  address: string;
  designation: string;
  dateAdded: string;
  permissions: string[];
}

interface AdminDetailProps {
  admin: Admin;
  onEdit: () => void;
  onDelete: () => void;
}

export default function AdminDetail({
  admin,
  onEdit,
  onDelete,
}: AdminDetailProps) {
  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete ${admin.name}?`)) {
      onDelete();
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-start mb-6">
        <h3 className="text-lg font-semibold">General</h3>
        <div className="flex gap-2">
          <button
            onClick={onEdit}
            className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors flex items-center gap-2"
          >
            Edit
            <Pencil size={16} />
          </button>
          <button
            onClick={handleDelete}
            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 size={20} />
          </button>
        </div>
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="text-sm text-gray-500 block mb-1">Id</label>
          <p className="text-gray-900 font-medium">{admin.id}</p>
        </div>

        <div>
          <label className="text-sm text-gray-500 block mb-1">Name</label>
          <p className="text-gray-900 font-medium">{admin.name}</p>
        </div>

        <div>
          <label className="text-sm text-gray-500 block mb-1">Contact</label>
          <p className="text-gray-900 font-medium">{admin.contact}</p>
        </div>

        <div>
          <label className="text-sm text-gray-500 block mb-1">Email</label>
          <p className="text-gray-900 font-medium">{admin.email}</p>
        </div>

        <div className="md:col-span-2">
          <label className="text-sm text-gray-500 block mb-1">Address</label>
          <p className="text-gray-900 font-medium">{admin.address}</p>
        </div>

        <div>
          <label className="text-sm text-gray-500 block mb-1">Role</label>
          <p className="text-gray-900 font-medium">{admin.designation}</p>
        </div>

        <div>
          <label className="text-sm text-gray-500 block mb-1">
            Date Added
          </label>
          <p className="text-gray-900 font-medium">{admin.dateAdded}</p>
        </div>
      </div>

      {/* Permissions */}
      <div className="mt-6">
        <label className="text-sm text-gray-500 block mb-2">
          Permissions
        </label>
        <div className="flex gap-2 flex-wrap">
          {admin.permissions.map((permission, idx) => (
            <span
              key={idx}
              className="inline-block px-4 py-2 bg-purple-100 text-purple-700 rounded-lg border border-purple-300"
            >
              {permission.replace('_', ' ').toUpperCase()}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}