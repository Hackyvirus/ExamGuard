'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminExamManager from './admin-exam-manager';
import AdminUserManager from './admin-user-manager';
import AdminAnalytics from './admin-analytics';

interface User {
  id: number;
  email: string;
  fullName: string;
  role: string;
}

interface AdminDashboardProps {
  user: User;
}

interface DashboardStats {
  totalExams: number;
  activeStudents: number;
  totalTeachers: number;
  upcomingExams: number;
  recentSubmissions: number;
  examsThisWeek: number;
}

export default function AdminDashboard({ user }: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('overview');

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-slate-900">
      <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-50">
        <div className="container-max flex items-center justify-between h-16 px-6">
          <div>
            <h1 className="text-2xl font-bold text-white">ExamGuard Admin</h1>
            <p className="text-slate-400 text-sm">Welcome, {user.fullName}</p>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-md transition-colors"
          >
            Logout
          </button>
        </div>
      </header>

      <nav className="bg-slate-800 border-b border-slate-700">
        <div className="container-max flex gap-4 overflow-x-auto px-6">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'exams', label: 'Manage Exams' },
            { id: 'users', label: 'Manage Users' },
            { id: 'analytics', label: 'Analytics' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-4 font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-slate-400 hover:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="container-max py-8 px-6">
        {activeTab === 'overview' && <AdminOverview />}
        {activeTab === 'exams' && <AdminExamManager />}
        {activeTab === 'users' && <AdminUserManager />}
        {activeTab === 'analytics' && <AdminAnalytics />}
      </main>
    </div>
  );
}

function AdminOverview() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, activityRes] = await Promise.all([
        fetch('/api/admin/dashboard/stats'),
        fetch('/api/admin/dashboard/recent-activity')
      ]);

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      if (activityRes.ok) {
        const activityData = await activityRes.json();
        setRecentActivity(activityData);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-slate-400">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Exams"
          value={stats?.totalExams || 0}
          change={`${stats?.examsThisWeek || 0} this week`}
          icon="📝"
        />
        <StatCard
          title="Active Students"
          value={stats?.activeStudents || 0}
          change={`${stats?.recentSubmissions || 0} recent submissions`}
          icon="👥"
        />
        <StatCard
          title="Teachers"
          value={stats?.totalTeachers || 0}
          change="Active accounts"
          icon="👨‍🏫"
        />
        <StatCard
          title="Upcoming Exams"
          value={stats?.upcomingExams || 0}
          change="Published exams"
          icon="📅"
        />
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Recent Activity</h3>
        {recentActivity.length === 0 ? (
          <p className="text-slate-400 text-center py-4">No recent activity</p>
        ) : (
          <div className="space-y-3">
            {recentActivity.map((activity, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 p-3 bg-slate-700/50 rounded-lg"
              >
                <div className="text-2xl">{getActivityIcon(activity.type)}</div>
                <div className="flex-1">
                  <p className="text-white text-sm">{activity.description}</p>
                  <p className="text-slate-400 text-xs mt-1">
                    {activity.studentName} • {formatDate(activity.timestamp)}
                  </p>
                </div>
                {activity.score !== undefined && (
                  <div className="text-right">
                    <p className="text-white font-medium">{activity.score}%</p>
                    <p className="text-slate-400 text-xs">Score</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, change, icon }: {
  title: string;
  value: number;
  change: string;
  icon: string;
}) {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-slate-400 text-sm font-medium">{title}</h3>
        <span className="text-2xl">{icon}</span>
      </div>
      <p className="text-3xl font-bold text-white mb-2">{value}</p>
      <p className="text-slate-500 text-xs">{change}</p>
    </div>
  );
}

function getActivityIcon(type: string): string {
  switch (type) {
    case 'submission':
      return '✅';
    case 'started':
      return '▶️';
    case 'violation':
      return '⚠️';
    default:
      return '📋';
  }
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  
  return date.toLocaleDateString();
}