'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { cn, formatDate, getInitials } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import {
  Users,
  ShieldCheck,
  BarChart3,
  Calendar,
  Loader2,
  Settings,
  UserCheck,
} from 'lucide-react';

const ROLES = ['MEMBER', 'PM', 'PO', 'ADMIN', 'SUPER_ADMIN', 'CAB_MEMBER', 'CAB_CHAIR'];

export default function AdminPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [newRole, setNewRole] = useState('MEMBER');
  const [updating, setUpdating] = useState(false);

  const loadData = async () => {
    try {
      const [usrs, sts] = await Promise.all([
        api.get<any[]>('/admin/users').catch(() => []),
        api.get<any>('/admin/stats').catch(() => null),
      ]);
      setUsers(usrs);
      setStats(sts);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleRoleUpdate = async () => {
    if (!selectedUser) return;
    setUpdating(true);
    try {
      await api.patch(`/admin/users/${selectedUser.id}/role`, { role: newRole });
      setUsers((prev) =>
        prev.map((u) => (u.id === selectedUser.id ? { ...u, role: newRole } : u))
      );
      setSelectedUser(null);
    } catch {}
    setUpdating(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  const statCards = stats ? [
    { label: 'Total Users', value: stats.totalUsers || users.length, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Total Projects', value: stats.totalProjects || 0, icon: BarChart3, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Total Tasks', value: stats.totalTasks || 0, icon: UserCheck, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Active Users', value: stats.activeUsers || 0, icon: Calendar, color: 'text-yellow-600', bg: 'bg-yellow-50' },
  ] : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Back Office</h1>
        <p className="text-sm text-gray-500 mt-1">System administration and user management</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="flex items-center gap-4 py-5">
                <div className={cn('h-12 w-12 rounded-xl flex items-center justify-center', stat.bg)}>
                  <Icon className={cn('h-6 w-6', stat.color)} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-gray-500">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>User Management</CardTitle>
          <span className="text-sm text-gray-500 ml-auto">{users.length} users</span>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-2 font-medium text-gray-500">User</th>
                  <th className="text-left py-3 px-2 font-medium text-gray-500">Email</th>
                  <th className="text-left py-3 px-2 font-medium text-gray-500">Role</th>
                  <th className="text-left py-3 px-2 font-medium text-gray-500">Joined</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-gray-400">No users found</td>
                  </tr>
                ) : (
                  users.map((user: any) => (
                    <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
                            <span className="text-xs font-medium text-primary-700">{getInitials(user.name)}</span>
                          </div>
                          <span className="font-medium text-gray-900">{user.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-2 text-gray-500">{user.email}</td>
                      <td className="py-3 px-2">
                        <Badge
                          color={user.role === 'SUPER_ADMIN' || user.role === 'ADMIN' ? 'purple' : user.role === 'PO' ? 'blue' : 'gray'}
                          size="sm"
                        >
                          {user.role?.replace(/_/g, ' ')}
                        </Badge>
                      </td>
                      <td className="py-3 px-2 text-gray-500">{user.createdAt ? formatDate(user.createdAt) : '-'}</td>
                      <td className="py-3 px-2 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => { setSelectedUser(user); setNewRole(user.role); }}
                        >
                          <Settings className="h-4 w-4 mr-1" />
                          Change Role
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Modal open={!!selectedUser} onClose={() => setSelectedUser(null)} title="Change User Role" size="sm">
        {selectedUser && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                <span className="text-sm font-medium text-primary-700">{getInitials(selectedUser.name)}</span>
              </div>
              <div>
                <p className="font-medium text-gray-900">{selectedUser.name}</p>
                <p className="text-sm text-gray-500">{selectedUser.email}</p>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">New Role</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              >
                {ROLES.map((role) => (
                  <option key={role} value={role}>{role.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" type="button" onClick={() => setSelectedUser(null)}>Cancel</Button>
              <Button onClick={handleRoleUpdate} loading={updating}>
                <ShieldCheck className="h-4 w-4" />
                Update Role
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
