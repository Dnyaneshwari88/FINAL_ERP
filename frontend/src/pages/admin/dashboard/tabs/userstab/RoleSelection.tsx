import { Users as UsersIcon, Shield } from 'lucide-react';

interface RoleSelectionProps {
  onSelectRole: (roleId: string) => void;
}

export default function RoleSelection({ onSelectRole }: RoleSelectionProps) {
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

  return (
    <div className="space-y-6">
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
                onClick={() => onSelectRole(role.id)}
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
  );
}