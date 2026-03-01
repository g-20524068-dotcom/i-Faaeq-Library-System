import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Search, 
  BookOpen, 
  Users, 
  QrCode, 
  Repeat, 
  Calendar, 
  Map, 
  FileText, 
  History, 
  UserCog,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Library,
  Sun,
  Moon,
  Heart,
  Code,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Role } from './types';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import OPAC from './components/OPAC';
import Inventory from './components/Inventory';
import Membership from './components/Membership';
import QRCard from './components/QRCard';
import UsageLog from './components/UsageLog';
import Circulation from './components/Circulation';
import Bookings from './components/Bookings';
import Reports from './components/Reports';
import UserManagement from './components/UserManagement';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isPublicOpac, setIsPublicOpac] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('pss_theme');
    return saved === 'dark';
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('pss_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('pss_theme', 'light');
    }
  }, [isDarkMode]);

  useEffect(() => {
    const savedUser = localStorage.getItem('pss_user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
    setIsPublicOpac(false);
    localStorage.setItem('pss_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    setActiveTab('dashboard');
    localStorage.removeItem('pss_user');
  };

  if (!user && !isPublicOpac) {
    return <Login onLogin={handleLogin} onPublicOpac={() => setIsPublicOpac(true)} />;
  }

  if (isPublicOpac && !user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 p-1.5 bg-slate-50 border border-slate-200 rounded-xl shadow-sm">
              <img 
                src="https://lh3.googleusercontent.com/d/1xaKnyLSRcx1-LVk6ba5ASej47kAqBm81" 
                alt="Logo Sekolah" 
                className="w-10 h-10 object-contain"
                referrerPolicy="no-referrer"
              />
              <div className="w-px h-6 bg-slate-200 mx-1" />
              <img 
                src="https://lh3.googleusercontent.com/d/1WqrnlB1FRCM3opO51pAoO6n0gFI6-uzT" 
                alt="Logo PSS" 
                className="w-10 h-10 object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-800 leading-tight uppercase">I-Faaeq Library System</h1>
              <p className="text-[10px] text-slate-500 font-medium">SK Lubok Temiang, WP Labuan</p>
            </div>
          </div>
          <button 
            onClick={() => setIsPublicOpac(false)}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-bold transition-colors"
          >
            Log Masuk
          </button>
        </header>
        <main className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Carian Buku</h2>
              <p className="text-slate-500 mt-1">Selamat datang ke portal carian buku Pusat Sumber SKLT.</p>
            </div>
            <OPAC />
          </div>
        </main>
      </div>
    );
  }

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'PENGAWAS', 'GURU'] },
    { id: 'opac', label: 'OPAC (Carian)', icon: Search, roles: ['ADMIN', 'PENGAWAS', 'GURU'] },
    { id: 'inventory', label: 'Inventori', icon: BookOpen, roles: ['ADMIN'] },
    { id: 'membership', label: 'Keahlian', icon: Users, roles: ['ADMIN'] },
    { id: 'qrcard', label: 'Kad Ahli QR', icon: QrCode, roles: ['ADMIN'] },
    { id: 'circulation', label: 'Sirkulasi', icon: Repeat, roles: ['ADMIN', 'PENGAWAS'] },
    { id: 'usage', label: 'Penggunaan PSS', icon: History, roles: ['ADMIN', 'PENGAWAS'] },
    { id: 'bookings', label: 'Tempahan', icon: Calendar, roles: ['ADMIN', 'PENGAWAS', 'GURU'] },
    { id: 'reports', label: 'Laporan', icon: FileText, roles: ['ADMIN'] },
    { id: 'users', label: 'Pengurusan Pengguna', icon: UserCog, roles: ['ADMIN'] },
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(user.peranan));

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard user={user} isDarkMode={isDarkMode} />;
      case 'opac': return <OPAC isDarkMode={isDarkMode} />;
      case 'inventory': return <Inventory isDarkMode={isDarkMode} />;
      case 'membership': return <Membership isDarkMode={isDarkMode} />;
      case 'qrcard': return <QRCard isDarkMode={isDarkMode} />;
      case 'circulation': return <Circulation user={user} isDarkMode={isDarkMode} />;
      case 'usage': return <UsageLog user={user} isDarkMode={isDarkMode} />;
      case 'bookings': return <Bookings user={user} isDarkMode={isDarkMode} />;
      case 'reports': return <Reports isDarkMode={isDarkMode} />;
      case 'users': return <UserManagement isDarkMode={isDarkMode} />;
      default: return <Dashboard user={user} isDarkMode={isDarkMode} />;
    }
  };

  return (
    <div className={`flex h-screen overflow-hidden transition-colors duration-300 ${isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      {/* Background Image with 40% Transparency */}
      <div 
        className="fixed inset-0 z-0 pointer-events-none opacity-40"
        style={{
          backgroundImage: `url('https://lh3.googleusercontent.com/d/10yLaPHSbSUnCyxGX26QX2j20YEvVw3bG')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: isDarkMode ? 'brightness(0.5) contrast(1.2)' : 'none'
        }}
      />

      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className={`${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-900'} text-slate-300 flex flex-col shadow-xl z-20`}
      >
        <div className="p-6 flex items-center gap-3 border-b border-slate-800 h-20">
          <div className="flex items-center gap-1.5 shrink-0 p-1 bg-slate-800/50 border border-slate-700 rounded-lg shadow-inner">
            <img 
              src="https://lh3.googleusercontent.com/d/1xaKnyLSRcx1-LVk6ba5ASej47kAqBm81" 
              alt="Logo Sekolah" 
              className="w-8 h-8 object-contain"
              referrerPolicy="no-referrer"
            />
            <div className="w-px h-4 bg-slate-700 mx-0.5" />
            <img 
              src="https://lh3.googleusercontent.com/d/1WqrnlB1FRCM3opO51pAoO6n0gFI6-uzT" 
              alt="Logo PSS" 
              className="w-8 h-8 object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          {isSidebarOpen && (
            <motion.span 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="font-bold text-white text-sm leading-tight uppercase"
            >
              I-Faaeq<br/>
              <span className="text-[10px] font-normal text-slate-400">Library System</span>
            </motion.span>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {filteredMenu.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 group ${
                activeTab === item.id 
                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' 
                : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon size={20} className={activeTab === item.id ? 'text-white' : 'text-slate-400 group-hover:text-emerald-400'} />
              {isSidebarOpen && (
                <motion.span 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="font-medium"
                >
                  {item.label}
                </motion.span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-red-500/10 hover:text-red-400 transition-colors group"
          >
            <LogOut size={20} className="text-slate-400 group-hover:text-red-400" />
            {isSidebarOpen && <span className="font-medium">Log Keluar</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 relative z-10">
        <header className={`h-20 border-b flex items-center justify-between px-8 shrink-0 transition-colors ${isDarkMode ? 'bg-slate-900/80 border-slate-800 backdrop-blur-md' : 'bg-white/80 border-slate-200 backdrop-blur-md'}`}>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className={`p-2 rounded-lg transition-colors ${isDarkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}
            >
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h1 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
              {menuItems.find(i => i.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`p-2 rounded-lg transition-colors ${isDarkMode ? 'bg-slate-800 text-amber-400 hover:bg-slate-700' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
              title={isDarkMode ? 'Tukar ke Mod Siang' : 'Tukar ke Mod Malam'}
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <div className="text-right hidden sm:block">
              <p className={`text-sm font-bold leading-none ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{user.nama_penuh}</p>
              <p className="text-xs text-slate-500 mt-1">{user.peranan}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold border-2 border-emerald-200">
              {user.nama_penuh.charAt(0)}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 flex flex-col">
          <div className="flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="max-w-7xl mx-auto"
              >
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </div>
          
          <footer className={`mt-12 pt-8 border-t text-center ${isDarkMode ? 'border-slate-800 text-slate-500' : 'border-slate-200 text-slate-400'}`}>
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-2 mb-1">
                <Sparkles size={14} className="text-amber-400" />
                <p className="text-[10px] font-black uppercase tracking-[0.2em]">Sistem Automasi Perpustakaan</p>
                <Sparkles size={14} className="text-amber-400" />
              </div>
              <p className="text-xs font-bold flex items-center justify-center gap-1.5 flex-wrap">
                <span>Dihasilkan oleh</span>
                <span className="text-emerald-500 dark:text-emerald-400">Cikgu Sofi</span>
                <span className="opacity-50">•</span>
                <span>Guru Perpustakaan dan Media</span>
                <span className="opacity-50">•</span>
                <span>Pusat Sumber Al-Faaeq</span>
                <span className="opacity-50">•</span>
                <span>SK Lubok Temiang</span>
                <span className="opacity-50">•</span>
                <span className="text-slate-900 dark:text-white">2026</span>
              </p>
              <div className="flex items-center gap-4 mt-2 opacity-50">
                <Heart size={14} className="hover:text-red-500 transition-colors cursor-pointer" />
                <Code size={14} className="hover:text-blue-500 transition-colors cursor-pointer" />
                <Library size={14} className="hover:text-emerald-500 transition-colors cursor-pointer" />
              </div>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
}
