'use client';
import { useState, useEffect, FormEvent } from 'react';
import { api } from '@/lib/api';
import { cn, formatDate, getStatusLabel, getStatusColor } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import {
  ShieldCheck,
  Plus,
  Search,
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-react';

type FilterStatus = 'all' | 'submitted' | 'approved' | 'rejected' | 'in_review';

export default function CABPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', changeType: '', justification: '' });

  const loadRequests = async () => {
    try {
      const data = await api.get<any[]>('/cab/requests');
      setRequests(data);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadRequests(); }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setCreating(true);
    try {
      const req = await api.post<any>('/cab/requests', form);
      setRequests((prev) => [req, ...prev]);
      setShowCreate(false);
      setForm({ title: '', description: '', changeType: '', justification: '' });
    } catch {}
    setCreating(false);
  };

  const handleAction = async (id: string, action: string) => {
    try {
      await api.patch(`/cab/requests/${id}`, { action });
      setRequests((prev) => prev.map((r) => r.id === id ? { ...r, status: action === 'approve' ? 'approved' : 'rejected' } : r));
    } catch {}
  };

  const filtered = requests.filter((r) => {
    if (filter !== 'all' && r.status !== filter) return false;
    if (search && !r.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const filterTabs: { key: FilterStatus; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'submitted', label: 'Submitted' },
    { key: 'in_review', label: 'In Review' },
    { key: 'approved', label: 'Approved' },
    { key: 'rejected', label: 'Rejected' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-purple-50 flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Change Advisory Board</h1>
              <p className="text-sm text-gray-500 mt-1">Review and manage change requests</p>
            </div>
          </div>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4" />
          New Change Request
        </Button>
      </div>

      <div className="flex items-center gap-4 flex-wrap">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search requests..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white pl-9 pr-4 py-2 text-sm placeholder-gray-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
          />
        </div>
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {filterTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={cn(
                'px-3 py-1.5 text-xs font-medium rounded-md transition-colors',
                filter === tab.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <ShieldCheck className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">No change requests found</p>
            </CardContent>
          </Card>
        ) : (
          filtered.map((req) => (
            <Card key={req.id}>
              <CardContent className="py-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-sm font-semibold text-gray-900">{req.title}</h3>
                      <Badge color={getStatusColor(req.status) as any} size="sm">{getStatusLabel(req.status)}</Badge>
                      {req.changeType && (
                        <Badge color="blue" size="sm">{req.changeType}</Badge>
                      )}
                    </div>
                    {req.description && (
                      <p className="text-sm text-gray-500 line-clamp-2 mb-2">{req.description}</p>
                    )}
                    <div className="flex items-center gap-4 text-xs text-gray-400">
                      <span>Submitted: {req.createdAt ? formatDate(req.createdAt) : '-'}</span>
                      {req.submitter?.name && <span>By: {req.submitter.name}</span>}
                    </div>
                  </div>
                  {(req.status === 'submitted' || req.status === 'in_review') && (
                    <div className="flex items-center gap-2 ml-4">
                      <Button variant="success" size="sm" onClick={() => handleAction(req.id, 'approve')}>
                        <ThumbsUp className="h-3.5 w-3.5 mr-1" />
                        Approve
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => handleAction(req.id, 'reject')}>
                        <ThumbsDown className="h-3.5 w-3.5 mr-1" />
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
                {req.justification && req.status !== 'submitted' && req.status !== 'in_review' && (
                  <div className="mt-3 text-xs text-gray-500 bg-gray-50 rounded-lg px-3 py-2 border border-gray-100">
                    <span className="font-medium text-gray-700">Justification: </span>
                    {req.justification}
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="New Change Request" size="lg">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Change request title" required />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the change"
              rows={3}
              className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm placeholder-gray-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Change Type</label>
              <select
                value={form.changeType}
                onChange={(e) => setForm({ ...form, changeType: e.target.value })}
                className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              >
                <option value="">Select type...</option>
                <option value="standard">Standard</option>
                <option value="emergency">Emergency</option>
                <option value="normal">Normal</option>
                <option value="major">Major</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Justification</label>
            <textarea
              value={form.justification}
              onChange={(e) => setForm({ ...form, justification: e.target.value })}
              placeholder="Why is this change needed?"
              rows={2}
              className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm placeholder-gray-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 resize-none"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" type="button" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button type="submit" loading={creating}>Submit Request</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
