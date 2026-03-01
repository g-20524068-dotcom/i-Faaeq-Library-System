import React, { useState, useEffect } from 'react';
import { 
  Book, 
  Users, 
  CalendarCheck, 
  Activity, 
  TrendingUp, 
  Clock,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { motion } from 'motion/react';
import { User } from '../types';

interface DashboardProps {
  user: User;
  isDarkMode: boolean;
}

export default function Dashboard({ user, isDarkMode }: DashboardProps) {
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalMembers: 0,
    activeLoans: 0,
    todayUsage: 0
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [booksRes, membersRes, usageRes, bbmRes, ruangRes] = await Promise.all([
          fetch('/api/books'),
          fetch('/api/members'),
          fetch('/api/reports/daily'),
          fetch('/api/bookings/bbm'),
          fetch('/api/bookings/ruang')
        ]);
        
        const books = await booksRes.json();
        const members = await membersRes.json();
        const daily = await usageRes.json();
        const bbm = await bbmRes.json();
        const ruang = await ruangRes.json();

        setStats({
          totalBooks: books.length,
          totalMembers: members.length,
          activeLoans: daily.loans.filter((l: any) => l.STATUS_PINJAMAN === 'DIPINJAM').length,
          todayUsage: daily.usage.length + bbm.length + ruang.length // Total activity/bookings
        });
      } catch (e) {
        console.error(e);
      }
    };
    fetchStats();
  }, []);

  const cards = [
    { label: 'Jumlah Koleksi', value: stats.totalBooks, icon: Book, color: 'bg-blue-500', trend: '+12' },
    { label: 'Jumlah Ahli', value: stats.totalMembers, icon: Users, color: 'bg-emerald-500', trend: '+5' },
    { label: 'Pinjaman Aktif', value: stats.activeLoans, icon: CalendarCheck, color: 'bg-amber-500', trend: '-2' },
    { label: 'Tempahan & Penggunaan', value: stats.todayUsage, icon: Activity, color: 'bg-purple-500', trend: '+24' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm backdrop-blur-sm">
        <div className="flex items-center gap-6">
          <div className="hidden sm:flex items-center gap-2 p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm shrink-0">
            <img 
              src="https://lh3.googleusercontent.com/d/1xaKnyLSRcx1-LVk6ba5ASej47kAqBm81" 
              alt="Logo Sekolah" 
              className="w-12 h-12 object-contain"
              referrerPolicy="no-referrer"
            />
            <div className="w-px h-8 bg-slate-200 dark:bg-slate-700 mx-1" />
            <img 
              src="https://lh3.googleusercontent.com/d/1WqrnlB1FRCM3opO51pAoO6n0gFI6-uzT" 
              alt="Logo PSS" 
              className="w-12 h-12 object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Selamat Kembali, {user.nama_penuh}!</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">Berikut adalah ringkasan aktiviti Pusat Sumber Al-Faaeq hari ini.</p>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800 px-5 py-3 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-inner">
          <Clock size={20} className="text-emerald-500" />
          <div className="text-right">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Tarikh Hari Ini</p>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
              {new Date().toLocaleDateString('ms-MY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white dark:bg-slate-900/80 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm card-hover backdrop-blur-sm"
          >
            <div className="flex items-start justify-between">
              <div className={`p-3 rounded-xl ${card.color} text-white shadow-lg shadow-${card.color.split('-')[1]}-500/20`}>
                <card.icon size={24} />
              </div>
              <div className={`flex items-center gap-1 text-xs font-bold ${card.trend.startsWith('+') ? 'text-emerald-600' : 'text-amber-600'}`}>
                {card.trend}
                {card.trend.startsWith('+') ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
              </div>
            </div>
            <div className="mt-4">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{card.label}</p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white mt-1">{card.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden backdrop-blur-sm">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <TrendingUp size={20} className="text-emerald-500" />
              Statistik Pinjaman Mingguan
            </h3>
            <button className="text-xs font-bold text-emerald-600 hover:text-emerald-700">Lihat Laporan Penuh</button>
          </div>
          <div className="p-8 h-[300px] flex items-end justify-between gap-4">
            {[45, 62, 38, 85, 54, 72, 40].map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                <div 
                  className="w-full bg-slate-100 dark:bg-slate-800 rounded-t-lg relative overflow-hidden group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/20 transition-colors"
                  style={{ height: `${h}%` }}
                >
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: '100%' }}
                    transition={{ delay: 0.5 + (i * 0.1), duration: 1 }}
                    className="absolute bottom-0 left-0 w-full bg-emerald-500/20"
                  />
                  <div className="absolute bottom-0 left-0 w-full h-1 bg-emerald-500" />
                </div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">
                  {['Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab', 'Aha'][i]}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 backdrop-blur-sm">
          <h3 className="font-bold text-slate-800 dark:text-white mb-6">Aktiviti Terkini</h3>
          <div className="space-y-6">
            {[
              { user: 'Ali bin Abu', action: 'Meminjam buku "Wuduk Mesti Sempurna"', time: '10 minit lepas', type: 'loan' },
              { user: 'Siti Aminah', action: 'Mendaftar sebagai ahli baharu', time: '25 minit lepas', type: 'member' },
              { user: 'GPM_SKLT', action: 'Menambah 5 koleksi buku baharu', time: '1 jam lepas', type: 'inventory' },
              { user: 'Ahmad Fauzi', action: 'Memulangkan buku "Mat Pantun"', time: '2 jam lepas', type: 'return' },
            ].map((activity, i) => (
              <div key={i} className="flex gap-4">
                <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                  activity.type === 'loan' ? 'bg-blue-500' : 
                  activity.type === 'member' ? 'bg-emerald-500' : 
                  activity.type === 'inventory' ? 'bg-purple-500' : 'bg-amber-500'
                }`} />
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{activity.user}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{activity.action}</p>
                  <p className="text-[10px] text-slate-400 mt-1 uppercase font-medium">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-8 py-2 text-sm font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white border border-slate-200 dark:border-slate-800 rounded-xl transition-colors">
            Lihat Semua Log
          </button>
        </div>
      </div>
    </div>
  );
}
