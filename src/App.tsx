import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { supabase } from './lib/supabase';
import Auth from './components/Auth';
import CustomerList from './components/CustomerList';
import CustomerForm from './components/CustomerForm';
import CustomerDetail from './components/CustomerDetail';
import { 
  Users, LayoutDashboard, LogOut, Menu, X, 
  ChevronRight, UserCircle, Loader2 
} from 'lucide-react';
import { Session } from '@supabase/supabase-js';

function Layout({ children, session }: { children: React.ReactNode; session: Session }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const navItems = [
    { name: '仪表盘', path: '/', icon: LayoutDashboard },
    { name: '客户管理', path: '/customers', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-stone-50 flex">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-stone-900/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 w-72 bg-white border-r border-stone-200 z-50 transition-transform duration-300 lg:translate-x-0 lg:static
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="h-full flex flex-col p-6">
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-stone-900 rounded-xl flex items-center justify-center text-white">
                <Users className="w-6 h-6" />
              </div>
              <span className="text-xl font-serif italic text-stone-900">CRM Journey</span>
            </div>
            <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden">
              <X className="w-6 h-6 text-stone-400" />
            </button>
          </div>

          <nav className="flex-1 space-y-2">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsSidebarOpen(false)}
                  className={`
                    flex items-center justify-between p-3 rounded-xl transition-all group
                    ${isActive ? 'bg-stone-900 text-white shadow-lg shadow-stone-200' : 'text-stone-500 hover:bg-stone-100 hover:text-stone-900'}
                  `}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="w-5 h-5" />
                    <span className="font-medium">{item.name}</span>
                  </div>
                  {isActive && <ChevronRight className="w-4 h-4" />}
                </Link>
              );
            })}
          </nav>

          <div className="pt-6 border-t border-stone-100">
            <div className="flex items-center gap-3 p-3 mb-4">
              <UserCircle className="w-10 h-10 text-stone-300" />
              <div className="overflow-hidden">
                <p className="text-sm font-medium text-stone-900 truncate">{session.user.email}</p>
                <p className="text-xs text-stone-400">管理员</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 p-3 text-stone-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">退出登录</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-stone-200 flex items-center justify-between px-6 lg:hidden">
          <button onClick={() => setIsSidebarOpen(true)}>
            <Menu className="w-6 h-6 text-stone-600" />
          </button>
          <span className="font-serif italic text-stone-900">CRM Journey</span>
          <div className="w-6" />
        </header>

        <div className="p-6 lg:p-10 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}

function Dashboard() {
  const [stats, setStats] = useState({ customers: 0, interactions: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      const [custRes, intRes] = await Promise.all([
        supabase.from('customers').select('*', { count: 'exact', head: true }),
        supabase.from('interactions').select('*', { count: 'exact', head: true })
      ]);
      setStats({
        customers: custRes.count || 0,
        interactions: intRes.count || 0
      });
      setLoading(false);
    }
    fetchStats();
  }, []);

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-stone-400" /></div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-serif italic text-stone-900">概览</h1>
        <p className="text-stone-500">欢迎回来，这是您的业务概况。</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-stone-100 rounded-2xl flex items-center justify-center text-stone-600">
              <Users className="w-6 h-6" />
            </div>
            <span className="text-stone-500 font-medium">总客户数</span>
          </div>
          <p className="text-4xl font-serif italic text-stone-900">{stats.customers}</p>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-stone-100 rounded-2xl flex items-center justify-center text-stone-600">
              <LayoutDashboard className="w-6 h-6" />
            </div>
            <span className="text-stone-500 font-medium">互动记录</span>
          </div>
          <p className="text-4xl font-serif italic text-stone-900">{stats.interactions}</p>
        </div>
      </div>

      <div className="bg-stone-900 rounded-3xl p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-center md:text-left">
          <h2 className="text-2xl font-serif italic mb-2">准备好记录新的旅程了吗？</h2>
          <p className="text-stone-400">快速添加新客户或记录最近的拜访动态。</p>
        </div>
        <div className="flex gap-4">
          <Link to="/customers/new" className="bg-white text-stone-900 px-6 py-3 rounded-xl font-medium hover:bg-stone-100 transition-colors">
            新增客户
          </Link>
          <Link to="/customers" className="bg-stone-800 text-white px-6 py-3 rounded-xl font-medium hover:bg-stone-700 transition-colors">
            查看列表
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-stone-400" />
      </div>
    );
  }

  if (!session) {
    return <Auth />;
  }

  return (
    <Router>
      <Layout session={session}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/customers" element={<CustomerList />} />
          <Route path="/customers/new" element={<CustomerForm />} />
          <Route path="/customers/:id" element={<CustomerDetail />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
}
