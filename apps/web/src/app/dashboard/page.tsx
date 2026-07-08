'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getUser, type User } from '@/lib/auth';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { TaskCard } from '@/components/TaskCard';
import { ProjectHealthBadge } from '@/components/ProjectHealthBadge';
import { Button } from '@/components/ui/Button';
import {
  CalendarClock,
  AlertTriangle,
  FolderKanban,
  CheckCircle2,
  ArrowRight,
  Plus,
  Loader2,
} from 'lucide-react';

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState({ tasksDueToday: 0, overdueTasks: 0, totalProjects: 0, totalTasks: 0 });
  const [myTasks, setMyTasks] = useState<any[]>([]);
  const [pendingApproval, setPendingApproval] = useState<any[]>([]);
  const [myProjects, setMyProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const u = await getUser();
        setUser(u);
        if (!u) return;

        const [tasksRes, projectsRes, approvalsRes] = await Promise.all([
          api.get<any[]>('/tasks?assignedToMe=true').catch(() => []),
          api.get<any[]>('/projects?memberOf=true').catch(() => []),
          api.get<any[]>('/tasks?pendingApproval=true').catch(() => []),
        ]);

        setMyTasks(tasksRes);
        setMyProjects(projectsRes);
        setPendingApproval(approvalsRes);

        const now = new Date();
        const todayStr = now.toISOString().split('T')[0];
        const tasksDueToday = tasksRes.filter((t: any) => t.dueDate?.startsWith(todayStr)).length;
        const overdueTasks = tasksRes.filter((t: any) => t.dueDate && t.dueDate < now.toISOString() && t.status !== 'done' && t.status !== 'cancelled').length;
        setStats({ tasksDueToday, overdueTasks, totalProjects: projectsRes.length, totalTasks: tasksRes.length });
      } catch {
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  const statCards = [
    { label: 'Tasks Due Today', value: stats.tasksDueToday, icon: CalendarClock, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Overdue Tasks', value: stats.overdueTasks, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
    { label: 'Total Tasks', value: stats.totalTasks, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Total Projects', value: stats.totalProjects, icon: FolderKanban, color: 'text-purple-600', bg: 'bg-purple-50' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name?.split(' ')[0] || 'User'}</h1>
          <p className="text-sm text-gray-500 mt-1">Here&apos;s your project overview</p>
        </div>
        <Link href="/projects">
          <Button>
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        </Link>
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>My Tasks</CardTitle>
            <Link href="/projects" className="text-sm text-primary-600 hover:text-primary-500 font-medium flex items-center gap-1 ml-auto">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-2">
            {myTasks.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">No tasks assigned to you</p>
            ) : (
              myTasks.slice(0, 5).map((task: any) => (
                <TaskCard key={task.id} task={task} />
              ))
            )}
            {myTasks.length > 5 && (
              <p className="text-xs text-gray-400 text-center pt-2">+{myTasks.length - 5} more tasks</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pending My Approval</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {pendingApproval.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">Nothing needs your approval</p>
            ) : (
              pendingApproval.slice(0, 5).map((task: any) => (
                <TaskCard key={task.id} task={task} />
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>My Projects</CardTitle>
          <Link href="/projects" className="text-sm text-primary-600 hover:text-primary-500 font-medium flex items-center gap-1 ml-auto">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {myProjects.length === 0 ? (
              <div className="col-span-full text-center py-8">
                <p className="text-sm text-gray-400 mb-3">You are not assigned to any projects yet</p>
                <Link href="/projects">
                  <Button variant="outline" size="sm">
                    <Plus className="h-4 w-4" />
                    Browse Projects
                  </Button>
                </Link>
              </div>
            ) : (
              myProjects.slice(0, 6).map((project: any) => (
                <Link key={project.id} href={`/projects/${project.id}`}>
                  <div className="rounded-lg border border-gray-200 bg-white p-4 hover:shadow-sm transition-shadow">
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="text-sm font-semibold text-gray-900">{project.name}</h4>
                      <Badge color={project.status === 'completed' ? 'green' : project.status === 'in_progress' ? 'yellow' : 'gray'} size="sm">
                        {project.status?.replace(/_/g, ' ')}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      {project.healthScore !== undefined && (
                        <ProjectHealthBadge score={project.healthScore} size="sm" />
                      )}
                      <span>{project.members?.length || 0} members</span>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
