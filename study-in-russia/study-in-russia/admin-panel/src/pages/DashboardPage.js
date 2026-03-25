import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, MapPin, ClipboardList, MessageSquare, Users, TrendingUp } from 'lucide-react';
import { applicationsAPI, universitiesAPI, citiesAPI, chatAPI } from '../api';
import { StatCard, PageLoader } from '../components/UI';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const STATUS_COLORS = { submitted: '#3b82f6', under_review: '#f59e0b', conditionally_accepted: '#8b5cf6', complete: '#10b981', rejected: '#ef4444' };

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recentApps, setRecentApps] = useState([]);
  const [unreadChats, setUnreadChats] = useState(0);

  useEffect(() => {
    Promise.all([
      applicationsAPI.getStats().catch(() => ({ data: { data: { stats: [], total: 0 } } })),
      universitiesAPI.getAll({ limit: 1 }).catch(() => ({ data: { total: 0 } })),
      citiesAPI.getAll().catch(() => ({ data: { data: [] } })),
      applicationsAPI.getAll({ limit: 5 }).catch(() => ({ data: { data: [] } })),
      chatAPI.getAll().catch(() => ({ data: { data: [] } })),
    ]).then(([appStats, unis, cities, apps, chats]) => {
      setStats({
        appStats: appStats.data.data.stats || [],
        total: appStats.data.data.total || 0,
        universities: unis.data.total || 0,
        cities: cities.data.data?.length || 0,
      });
      setRecentApps(apps.data.data || []);
      const unread = (chats.data.data || []).filter(c => c.unreadByAdmin > 0).length;
      setUnreadChats(unread);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  const chartData = stats?.appStats.map(s => ({
    name: s._id?.replace('_', ' '),
    value: s.count,
    fill: STATUS_COLORS[s._id] || '#6b7280'
  })) || [];

  return (
    <div className="fade-in">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-sm text-gray-500">Welcome back! Here's what's happening.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={ClipboardList} label="Total Applications" value={stats?.total || 0} color="blue" />
        <StatCard icon={Building2} label="Universities" value={stats?.universities || 0} color="purple" />
        <StatCard icon={MapPin} label="Cities" value={stats?.cities || 0} color="green" />
        <StatCard icon={MessageSquare} label="Unread Chats" value={unreadChats} color="yellow" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Applications by Status */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-900 mb-4">Applications by Status</h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-40 text-gray-400 text-sm">No data yet</div>
          )}
        </div>

        {/* Status Pie */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-900 mb-4">Status Distribution</h3>
          {chartData.length > 0 ? (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="60%" height={180}>
                <PieChart>
                  <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70}>
                    {chartData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {chartData.map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: item.fill }} />
                    <span className="text-gray-600 capitalize">{item.name}</span>
                    <span className="ml-auto font-semibold text-gray-900">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-40 text-gray-400 text-sm">No data yet</div>
          )}
        </div>
      </div>

      {/* Recent Applications */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h3 className="font-semibold text-gray-900">Recent Applications</h3>
          <Link to="/applications" className="text-sm text-blue-600 hover:text-blue-700">View all →</Link>
        </div>
        {recentApps.length > 0 ? (
          <div className="divide-y">
            {recentApps.map(app => (
              <Link key={app._id} to={`/applications/${app._id}`} className="flex items-center gap-4 px-5 py-3 hover:bg-gray-50 transition-colors">
                <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold text-sm flex-shrink-0">
                  {app.fullName?.[0] || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900 truncate">{app.fullName}</div>
                  <div className="text-xs text-gray-500 truncate">{app.university?.name?.en || 'Unknown University'}</div>
                </div>
                <span className={`px-2.5 py-0.5 text-xs rounded-full font-medium flex-shrink-0 ${
                  { submitted: 'bg-blue-100 text-blue-700', under_review: 'bg-yellow-100 text-yellow-700', complete: 'bg-green-100 text-green-700', rejected: 'bg-red-100 text-red-700', conditionally_accepted: 'bg-purple-100 text-purple-700' }[app.status] || 'bg-gray-100 text-gray-600'
                }`}>{app.status?.replace('_', ' ')}</span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="py-10 text-center text-sm text-gray-400">No applications yet</div>
        )}
      </div>
    </div>
  );
}
