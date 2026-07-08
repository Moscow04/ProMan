'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { cn, formatDate, getStatusLabel, getStatusColor, getHealthColor } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { KanbanBoard } from '@/components/KanbanBoard';
import { ProjectHealthBadge } from '@/components/ProjectHealthBadge';
import {
  ArrowLeft,
  Calendar,
  Users,
  User,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Target,
  FileText,
  ListTodo,
  Activity,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';

const TABS = ['Overview', 'Tasks', 'Team', 'Timeline', 'Risks', 'Health'] as const;
const KANBAN_COLUMNS = ['backlog', 'todo', 'in_progress', 'in_review', 'done'];

export default function ProjectDetailPage() {
  const params = useParams();
  const [project, setProject] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<string>('Overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [proj, tsks] = await Promise.all([
          api.get<any>(`/projects/${params.id}`),
          api.get<any[]>(`/tasks?projectId=${params.id}`).catch(() => []),
        ]);
        setProject(proj);
        setTasks(tsks);
      } catch {
      } finally {
        setLoading(false);
      }
    };
    if (params.id) load();
  }, [params.id]);

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    try {
      await api.patch(`/tasks/${taskId}`, { status: newStatus });
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
      );
    } catch {}
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Project not found</p>
        <Link href="/projects"><Button variant="outline" className="mt-4">Back to Projects</Button></Link>
      </div>
    );
  }

  const healthColor = project.healthScore !== undefined ? getHealthColor(project.healthScore) : 'gray';

  const milestones = project.milestones || [];
  const risks = project.risks || [];
  const members = project.members || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/projects" className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
            <Badge color={getStatusColor(project.status) as any}>{getStatusLabel(project.status)}</Badge>
            {project.healthScore !== undefined && (
              <ProjectHealthBadge score={project.healthScore} size="sm" />
            )}
          </div>
          <p className="text-sm text-gray-500 mt-1">{project.description}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'PO Name', value: project.poName || 'N/A', icon: User },
          { label: 'Start Date', value: project.startDate ? formatDate(project.startDate) : 'N/A', icon: Calendar },
          { label: 'End Date', value: project.endDate ? formatDate(project.endDate) : 'N/A', icon: Clock },
          { label: 'Members', value: `${members.length} members`, icon: Users },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="flex items-center gap-3 py-4">
                <div className="h-10 w-10 rounded-lg bg-gray-50 flex items-center justify-center">
                  <Icon className="h-5 w-5 text-gray-400" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">{stat.label}</p>
                  <p className="text-sm font-medium text-gray-900">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="border-b border-gray-200">
        <nav className="flex gap-6 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'pb-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors',
                activeTab === tab
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              )}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      <div>
        {activeTab === 'Overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <Card>
                <CardHeader><CardTitle>About</CardTitle></CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">{project.description || 'No description provided.'}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle>Quick Stats</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: 'Total Tasks', value: tasks.length, icon: ListTodo, color: 'text-blue-600', bg: 'bg-blue-50' },
                      { label: 'Completed', value: tasks.filter((t) => t.status === 'done').length, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
                      { label: 'In Progress', value: tasks.filter((t) => t.status === 'in_progress').length, icon: Activity, color: 'text-yellow-600', bg: 'bg-yellow-50' },
                      { label: 'Overdue', value: tasks.filter((t) => t.status !== 'done' && t.dueDate && new Date(t.dueDate) < new Date()).length, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
                    ].map((s) => {
                      const Icon = s.icon;
                      return (
                        <div key={s.label} className={cn('rounded-xl p-4', s.bg)}>
                          <div className="flex items-center gap-3">
                            <Icon className={cn('h-5 w-5', s.color)} />
                            <div>
                              <p className="text-xl font-bold text-gray-900">{s.value}</p>
                              <p className="text-xs text-gray-500">{s.label}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
            <div>
              <Card>
                <CardHeader><CardTitle>Launch Readiness</CardTitle></CardHeader>
                <CardContent className="text-center py-8">
                  <div className="text-4xl font-bold mb-2" style={{ color: healthColor === 'green' ? '#16a34a' : healthColor === 'yellow' ? '#ca8a04' : '#dc2626' }}>
                    {project.healthScore ?? 'N/A'}
                  </div>
                  <p className="text-sm text-gray-500 mb-4">Health Score</p>
                  {project.healthScore !== undefined && (
                    <ProjectHealthBadge score={project.healthScore} size="lg" className="justify-center" />
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {activeTab === 'Tasks' && (
          <KanbanBoard tasks={tasks} columns={KANBAN_COLUMNS} onStatusChange={handleStatusChange} />
        )}

        {activeTab === 'Team' && (
          <Card>
            <CardHeader><CardTitle>Team Members</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {members.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-8">No team members assigned</p>
                ) : (
                  members.map((member: any, idx: number) => (
                    <div key={member.userId || idx} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-primary-100 flex items-center justify-center">
                          <span className="text-xs font-medium text-primary-700">{member.name?.[0] || '?'}</span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{member.name || member.userId}</p>
                          <p className="text-xs text-gray-500">{member.role || 'Member'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        {member.allocation && (
                          <span className="text-sm text-gray-600">{member.allocation}%</span>
                        )}
                        <Badge color={member.role === 'PO' ? 'blue' : member.role === 'PM' ? 'purple' : 'gray'} size="sm">
                          {member.role || 'Member'}
                        </Badge>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === 'Timeline' && (
          <Card>
            <CardHeader><CardTitle>Milestones</CardTitle></CardHeader>
            <CardContent>
              {milestones.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-8">No milestones defined</p>
              ) : (
                <div className="space-y-4">
                  {milestones.map((ms: any, idx: number) => (
                    <div key={ms.id || idx} className="flex items-center gap-4 py-3 border-b border-gray-100 last:border-0">
                      <div className={cn('h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0', ms.completed ? 'bg-green-100' : 'bg-gray-100')}>
                        <Target className={cn('h-4 w-4', ms.completed ? 'text-green-600' : 'text-gray-400')} />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{ms.title || ms.name}</p>
                        {ms.date && <p className="text-xs text-gray-500">{formatDate(ms.date)}</p>}
                      </div>
                      {ms.completed && <CheckCircle2 className="h-5 w-5 text-green-500" />}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {activeTab === 'Risks' && (
          <Card>
            <CardHeader><CardTitle>Risk Register</CardTitle></CardHeader>
            <CardContent>
              {risks.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-8">No risks recorded</p>
              ) : (
                <div className="space-y-3">
                  {risks.map((risk: any, idx: number) => (
                    <div key={risk.id || idx} className="rounded-lg border border-gray-200 p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="text-sm font-semibold text-gray-900">{risk.title || risk.name}</h4>
                        <Badge color={risk.severity === 'high' ? 'red' : risk.severity === 'medium' ? 'yellow' : 'green'} size="sm">
                          {risk.severity || 'Low'}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">{risk.description}</p>
                      {risk.mitigation && (
                        <div className="mt-2 flex items-start gap-2 text-xs text-gray-500">
                          <AlertTriangle className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                          <span>{risk.mitigation}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {activeTab === 'Health' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle>Launch Readiness Score</CardTitle></CardHeader>
              <CardContent className="text-center py-8">
                <div className="text-6xl font-bold mb-4" style={{ color: healthColor === 'green' ? '#16a34a' : healthColor === 'yellow' ? '#ca8a04' : '#dc2626' }}>
                  {project.healthScore ?? 'N/A'}
                </div>
                <ProjectHealthBadge score={project.healthScore ?? 0} size="lg" className="justify-center" />
                <p className="text-sm text-gray-500 mt-4">
                  {project.healthScore >= 80 ? 'Project is on track' : project.healthScore >= 50 ? 'Project needs attention' : 'Project is at risk'}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Score Breakdown</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { label: 'Schedule', value: project.healthBreakdown?.schedule ?? 75 },
                    { label: 'Budget', value: project.healthBreakdown?.budget ?? 80 },
                    { label: 'Quality', value: project.healthBreakdown?.quality ?? 70 },
                    { label: 'Resources', value: project.healthBreakdown?.resources ?? 85 },
                    { label: 'Risk', value: project.healthBreakdown?.risk ?? 60 },
                  ].map((item) => {
                    const c = item.value >= 80 ? 'bg-green-500' : item.value >= 50 ? 'bg-yellow-500' : 'bg-red-500';
                    return (
                      <div key={item.label}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-700">{item.label}</span>
                          <span className="font-medium text-gray-900">{item.value}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
                          <div className={cn('h-full rounded-full transition-all', c)} style={{ width: `${item.value}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
