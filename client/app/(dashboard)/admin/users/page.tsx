'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MessageSquare } from 'lucide-react';
import api, { getErrorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { urlBuilder } from '@/lib/query-builder';
import { formatDate } from '@/lib/format';
import StatusBadge from '@/components/status-badge';
import FilterChips from '@/components/filter-chips';
import { Button } from '@/components/ui/button';
import NewConversationDialog from '../../_components/new-conversation-dialog';

interface UserRow {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'user' | 'admin';
  createdAt: string;
}

const ROLE_FILTERS = [
  { value: '', label: 'Everyone' },
  { value: 'admin', label: 'Admins' },
  { value: 'user', label: 'Users' },
];

/** Find any user, make or remove admins, and message anyone (e.g. a landlord). */
export default function AdminUsersPage() {
  const router = useRouter();
  const { user: me } = useAuth();
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [users, setUsers] = useState<UserRow[]>([]);
  const [error, setError] = useState('');
  const [messaging, setMessaging] = useState<UserRow | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      const response = await api.get<{ data: { data: UserRow[] } }>(
        urlBuilder.users.list({ search: search || undefined, role: role || undefined, limit: 50 })
      );
      setUsers(response.data.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load users'));
    }
  }, [search, role]);

  // Search as you type, after a short pause
  useEffect(() => {
    const timer = setTimeout(fetchUsers, 300);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  const toggleAdmin = async (user: UserRow) => {
    const nextRole = user.role === 'admin' ? 'user' : 'admin';
    const verb = nextRole === 'admin' ? 'Make' : 'Remove';
    if (!window.confirm(`${verb} ${user.firstName} ${user.lastName} ${nextRole === 'admin' ? 'an admin' : 'as admin'}?`)) return;
    try {
      await api.put(urlBuilder.users.setRole(user._id), { role: nextRole });
      await fetchUsers();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to change role'));
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Users</h1>
        <p className="text-gray-400 mt-1">
          Manage admins and message anyone. Role changes apply when the person next signs in (or within 30 minutes).
        </p>
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name or email"
        className="w-full max-w-md px-3 py-2 mb-4 bg-white/5 border border-white/10 rounded text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-400"
      />
      <FilterChips options={ROLE_FILTERS} value={role} onChange={setRole} />

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {users.length === 0 ? (
        <p className="text-gray-400 py-8 text-center">No users found.</p>
      ) : (
        <div className="bg-black border border-white/10 rounded-lg overflow-x-auto">
          <table className="w-full stack-sm">
            <thead>
              <tr className="border-b border-white/10">
                {['Name', 'Email', 'Role', 'Joined', ''].map((h) => (
                  <th key={h} className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id} className="border-b border-white/10 last:border-b-0">
                  <td className="py-3 px-4 text-white">
                    {user.firstName} {user.lastName}
                  </td>
                  <td data-label="Email" className="py-3 px-4 text-gray-300">{user.email}</td>
                  <td data-label="Role" className="py-3 px-4">
                    <StatusBadge status={user.role} />
                  </td>
                  <td data-label="Joined" className="py-3 px-4 text-gray-300 text-sm">{formatDate(user.createdAt)}</td>
                  <td className="py-3 px-4">
                    <div className="flex justify-end max-lg:justify-start gap-2">
                      {user.role !== 'admin' && (
                        <Button size="sm" variant="outline" onClick={() => setMessaging(user)}>
                          <MessageSquare className="w-4 h-4 mr-1" />
                          Message
                        </Button>
                      )}
                      {user._id !== me?._id && (
                        <Button size="sm" variant="outline" onClick={() => toggleAdmin(user)}>
                          {user.role === 'admin' ? 'Remove admin' : 'Make admin'}
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <NewConversationDialog
        open={!!messaging}
        onClose={() => setMessaging(null)}
        onCreated={(id) => router.push(`/messages?c=${id}`)}
        recipient={
          messaging ? { userId: messaging._id, name: `${messaging.firstName} ${messaging.lastName}` } : undefined
        }
      />
    </div>
  );
}
