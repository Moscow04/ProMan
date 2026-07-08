'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { cn, formatDate, formatDateTime, getStatusLabel, getStatusColor } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { ApprovalTimeline } from '@/components/ApprovalTimeline';
import { CommentThread } from '@/components/CommentThread';
import {
  ArrowLeft,
  User,
  Calendar,
  FolderKanban,
  AlertCircle,
  Edit2,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';

const STATUS_TRANSITIONS: Record<string, string[]> = {
  backlog: ['todo'],
  todo: ['in_progress', 'cancelled'],
  in_progress: ['in_review', 'done', 'cancelled'],
  in_review: ['done', 'in_progress', 'cancelled'],
  done: ['in_progress'],
  cancelled: ['backlog'],
};

export default function TaskDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [task, setTask] = useState<any>(null);
  const [approvals, setApprovals] = useState<any[]>([]);
  const [comments, setComments] = useState<any[]>([]);
  const [dependencies, setDependencies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEdit, setShowEdit] = useState(false);
  const [transitLoading, setTransitLoading] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ title: '', description: '', dueDate: '' });

  const loadTask = async () => {
    try {
      const [tsk, apprs, cmts, deps] = await Promise.all([
        api.get<any>(`/tasks/${params.id}`),
        api.get<any[]>(`/tasks/${params.id}/approvals`).catch(() => []),
        api.get<any[]>(`/tasks/${params.id}/comments`).catch(() => []),
        api.get<any[]>(`/tasks/${params.id}/dependencies`).catch(() => []),
      ]);
      setTask(tsk);
      setApprovals(apprs);
      setComments(cmts);
      setDependencies(deps);
      setEditForm({ title: tsk.title || '', description: tsk.description || '', dueDate: tsk.dueDate ? tsk.dueDate.split('T')[0] : '' });
    } catch {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (params.id) loadTask(); }, [params.id]);

  const handleStatusChange = async (newStatus: string) => {
    setTransitLoading(newStatus);
    try {
      await api.patch(`/tasks/${params.id}`, { status: newStatus });
      setTask((prev: any) => ({ ...prev, status: newStatus }));
    } catch {}
    setTransitLoading(null);
  };

  const handleEdit = async () => {
    try {
      const updated = await api.patch<any>(`/tasks/${params.id}`, editForm);
      setTask((prev: any) => ({ ...prev, ...updated }));
      setShowEdit(false);
    } catch {}
  };

  const handleAddComment = async (text: string, parentId?: string) => {
    const newComment = await api.post<any>(`/tasks/${params.id}/comments`, { text, parentId });
    setComments((prev) => [...prev, newComment]);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (!task) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Task not found</p>
        <Button variant="outline" className="mt-4" onClick={() => router.back()}>Go Back</Button>
      </div>
    );
  }

  const allowedTransitions = STATUS_TRANSITIONS[task.status] || [];

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-xl font-bold text-gray-900">{task.title}</h1>
            <Badge color={getStatusColor(task.status) as any}>{getStatusLabel(task.status)}</Badge>
            {task.priority && (
              <Badge color={task.priority === 'high' ? 'red' : task.priority === 'medium' ? 'yellow' : 'gray'} size="sm">
                {task.priority}
              </Badge>
            )}
            {task.approvalStatus && (
              <Badge color={task.approvalStatus === 'approved' ? 'green' : task.approvalStatus === 'rejected' ? 'red' : 'yellow'} size="sm">
                {getStatusLabel(task.approvalStatus)}
              </Badge>
            )}
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={() => setShowEdit(true)}>
          <Edit2 className="h-4 w-4" />
          Edit
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 whitespace-pre-wrap">{task.description || 'No description provided.'}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {allowedTransitions.length === 0 ? (
                  <p className="text-sm text-gray-400">No further transitions available</p>
                ) : (
                  allowedTransitions.map((status) => (
                    <Button
                      key={status}
                      variant="outline"
                      size="sm"
                      onClick={() => handleStatusChange(status)}
                      loading={transitLoading === status}
                    >
                      Move to {getStatusLabel(status)}
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Comments</CardTitle>
            </CardHeader>
            <CardContent>
              <CommentThread comments={comments} onAddComment={handleAddComment} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 text-sm">
                <User className="h-4 w-4 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500">Assignee</p>
                  <p className="font-medium text-gray-900">{task.assignee?.name || 'Unassigned'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-4 w-4 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500">Due Date</p>
                  <p className="font-medium text-gray-900">{task.dueDate ? formatDate(task.dueDate) : 'No due date'}</p>
                </div>
              </div>
              {task.project && (
                <div className="flex items-center gap-3 text-sm">
                  <FolderKanban className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Project</p>
                    <Link href={`/projects/${task.project.id}`} className="font-medium text-primary-600 hover:text-primary-500">
                      {task.project.name}
                    </Link>
                  </div>
                </div>
              )}
              {task.createdAt && (
                <div className="flex items-center gap-3 text-sm">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Created</p>
                    <p className="font-medium text-gray-900">{formatDateTime(task.createdAt)}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {dependencies.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Dependencies ({dependencies.length})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {dependencies.map((dep: any) => (
                  <Link key={dep.id} href={`/tasks/${dep.id}`}>
                    <div className="flex items-center gap-2 text-sm text-gray-700 hover:text-primary-600 py-1.5">
                      <ChevronRight className="h-3.5 w-3.5 text-gray-300" />
                      <span>{dep.title}</span>
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>
          )}

          {approvals.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Approval History</CardTitle>
              </CardHeader>
              <CardContent>
                <ApprovalTimeline events={approvals} />
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <Modal open={showEdit} onClose={() => setShowEdit(false)} title="Edit Task">
        <div className="space-y-4">
          <Input label="Title" value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={editForm.description}
              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              rows={4}
              className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm placeholder-gray-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 resize-none"
            />
          </div>
          <Input label="Due Date" type="date" value={editForm.dueDate} onChange={(e) => setEditForm({ ...editForm, dueDate: e.target.value })} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" type="button" onClick={() => setShowEdit(false)}>Cancel</Button>
            <Button onClick={handleEdit}>Save Changes</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
