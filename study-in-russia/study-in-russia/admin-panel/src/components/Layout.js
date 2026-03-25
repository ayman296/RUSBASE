import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Building2, MapPin, FileText, ClipboardList,
  MessageSquare, DollarSign, BookOpen, Bell, Languages, LogOut, Menu, X, GraduationCap
} from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { to: '/universities', icon: Building2, label: 'Universities' },
  { to: '/cities', icon: MapPin, label: 'Cities' },
  { to: '/documents', icon: FileText, label: 'Documents' },
  { to: '/applications', icon: ClipboardList, label: 'Applications' },
  { to: '/chat', icon: MessageSquare, label: 'Chat' },
  { to: '/currency', icon: DollarSign, label: 'Currency' },
  { to: '/study-info', icon: BookOpen, label: 'Study Info' },
  { to: '/notifications', icon: Bell, label: 'Notifications' },
  { to: '/translations', icon: Languages, label: 'Translations' },
];

export default function Layout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-16'} bg-slate-900 text-white transition-all duration-300 flex flex-col`}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-700">
          <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <GraduationCap size={20} className="text-white" />
          </div>
          {sidebarOpen && <span className="font-bold text-sm leading-tight">Study in Russia<br/><span className="text-slate-400 font-normal text-xs">Admin Panel</span></span>}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label, exact }) => (
            <NavLink
              key={to}
              to={to}
              end={exact}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 text-sm transition-colors hover:bg-slate-700 ${isActive ? 'bg-blue-600 text-white' : 'text-slate-300'}`
              }
            >
              <Icon size={18} className="flex-shrink-0" />
              {sidebarOpen && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-4 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors border-t border-slate-700 text-sm">
          <LogOut size={18} className="flex-shrink-0" />
          {sidebarOpen && <span>Logout</span>}
        </button>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="bg-white border-b px-6 py-3 flex items-center gap-4">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-500 hover:text-gray-700">
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <h1 className="text-gray-800 font-semibold text-sm">Study in Russia — Admin Panel</h1>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
