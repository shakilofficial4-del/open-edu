import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  Users, 
  Settings, 
  BookOpen, 
  GraduationCap, 
  Video, 
  Plus, 
  LayoutDashboard,
  ChevronRight
} from 'lucide-react';
import AdminClasses from './admin/Classes';
import AdminSubjects from './admin/Subjects';
import AdminLessons from './admin/Lessons';
import AdminUsers from './admin/Users';
import { Button } from '@/components/ui/button';

export default function AdminDashboard() {
  const location = useLocation();

  const navItems = [
    { name: 'Overview', path: '/admin', icon: LayoutDashboard },
    { name: 'Classes', path: '/admin/classes', icon: GraduationCap },
    { name: 'Subjects', path: '/admin/subjects', icon: BookOpen },
    { name: 'Lessons', path: '/admin/lessons', icon: Video },
    { name: 'Users', path: '/admin/users', icon: Users },
  ];

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-neutral-100/50">
      {/* Admin Sidebar */}
      <aside className="w-full lg:w-64 bg-white border-r p-6 flex flex-col gap-8 shrink-0">
        <div className="space-y-1">
          <h2 className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground px-3 mb-4">Admin Hub</h2>
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path}>
                <div className={`flex items-center gap-3 px-3 py-3 rounded-xl font-bold transition-all ${
                  isActive ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' : 'text-neutral-500 hover:bg-neutral-50'
                }`}>
                  <item.icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </aside>

      {/* Main Admin Area */}
      <main className="flex-1 p-6 md:p-10">
        <Routes>
          <Route path="/" element={<AdminOverview />} />
          <Route path="/classes" element={<AdminClasses />} />
          <Route path="/subjects" element={<AdminSubjects />} />
          <Route path="/lessons" element={<AdminLessons />} />
          <Route path="/users" element={<AdminUsers />} />
        </Routes>
      </main>
    </div>
  );
}

function AdminOverview() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-black">System Overview</h1>
          <p className="text-muted-foreground font-medium">Detailed insights into your platform's performance.</p>
        </div>
        <div className="flex gap-4">
          <Button className="rounded-full shadow-lg shadow-primary/20 gap-2">
            <Plus className="w-4 h-4" />
            Quick Action
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Students', value: '1,248', change: '+12%', icon: Users },
          { label: 'Active Lessons', value: '342', change: '+5%', icon: Video },
          { label: 'Tests Taken', value: '8,921', change: '+18%', icon: BookOpen },
          { label: 'Platform Rating', value: '4.9', change: '+0.1', icon: Settings },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border shadow-sm space-y-4">
            <div className="bg-primary/10 w-10 h-10 rounded-xl flex items-center justify-center text-primary">
              <stat.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-muted-foreground font-bold text-xs uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-3xl font-black">{stat.value}</h3>
              <p className="text-xs font-bold text-green-500 mt-1">{stat.change} <span className="text-muted-foreground">vs last month</span></p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         <div className="bg-white p-8 rounded-[2.5rem] border shadow-sm">
            <h3 className="text-xl font-bold mb-6">Recent Platform Activity</h3>
            <div className="space-y-6">
               {[...Array(5)].map((_, i) => (
                 <div key={i} className="flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-neutral-100" />
                      <div>
                        <p className="font-bold text-sm">New student joined</p>
                        <p className="text-xs text-muted-foreground">shakilofficial4@gmail.com</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">2 mins ago</span>
                 </div>
               ))}
            </div>
         </div>
      </div>
    </div>
  );
}
