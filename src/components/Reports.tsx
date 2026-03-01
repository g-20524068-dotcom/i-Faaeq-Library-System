import React, { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  AreaChart,
  Area
} from 'recharts';
import { Calendar, TrendingUp, BarChart3, PieChart, Users } from 'lucide-react';
import { motion } from 'motion/react';

const MONTHS = [
  'Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun',
  'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'
];

export default function Reports({ isDarkMode }: { isDarkMode: boolean }) {
  const [monthlyData, setMonthlyData] = useState<any[]>([]);
  const [dailyData, setDailyData] = useState<any[]>([]);
  const [activeTeachers, setActiveTeachers] = useState<any[]>([]);
  const [comparison, setComparison] = useState({ murid: 0, guru: 0 });
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    fetchReportData();
  }, [selectedMonth, selectedYear]);

  const fetchReportData = async () => {
    try {
      const res = await fetch(`/api/reports/room-usage?year=${selectedYear}&month=${selectedMonth}`);
      const data = await res.json();
      
      // Format monthly data for chart
      const formattedMonthly = MONTHS.map((name, index) => {
        const monthNum = (index + 1).toString().padStart(2, '0');
        const found = data.monthly.find((m: any) => m.month === monthNum);
        return {
          name,
          tempahan: found ? found.count : 0
        };
      });
      setMonthlyData(formattedMonthly);

      // Format daily data for chart
      const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
      const formattedDaily = Array.from({ length: daysInMonth }, (_, i) => {
        const day = (i + 1).toString().padStart(2, '0');
        const found = data.daily.find((d: any) => d.day === day);
        return {
          day: (i + 1).toString(),
          tempahan: found ? found.count : 0
        };
      });
      setDailyData(formattedDaily);
      setActiveTeachers(data.activeTeachers || []);
      setComparison(data.comparison || { murid: 0, guru: 0 });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Laporan Analitik PSS</h2>
          <p className="text-slate-500 dark:text-slate-400">Analisis penggunaan ruang Pusat Sumber dan Bilik Tayangan.</p>
        </div>
        <div className="flex items-center gap-3">
          <select 
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm font-bold text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-blue-500 shadow-sm"
          >
            {MONTHS.map((m, i) => (
              <option key={m} value={i + 1}>{m}</option>
            ))}
          </select>
          <select 
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm font-bold text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-blue-500 shadow-sm"
          >
            {[2024, 2025, 2026].map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Daily Usage in Month */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl backdrop-blur-sm"
          >
            <div className="flex items-center justify-between mb-8">
              <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <TrendingUp size={20} className="text-blue-500" />
                Kekerapan Penggunaan Harian ({MONTHS[selectedMonth - 1]})
              </h3>
              <div className="px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg text-[10px] font-black uppercase tracking-widest">
                Statistik Harian
              </div>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyData}>
                  <defs>
                    <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#1e293b' : '#f1f5f9'} />
                  <XAxis 
                    dataKey="day" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 600, fill: isDarkMode ? '#64748b' : '#94a3b8' }}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 600, fill: isDarkMode ? '#64748b' : '#94a3b8' }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: isDarkMode ? '#0f172a' : '#fff', 
                      borderRadius: '16px', 
                      border: 'none', 
                      boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                      color: isDarkMode ? '#fff' : '#000'
                    }}
                    cursor={{ stroke: '#3b82f6', strokeWidth: 2 }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="tempahan" 
                    stroke="#3b82f6" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorTemp)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Monthly Usage in Year */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl backdrop-blur-sm"
          >
            <div className="flex items-center justify-between mb-8">
              <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <BarChart3 size={20} className="text-emerald-500" />
                Kekerapan Penggunaan Bulanan ({selectedYear})
              </h3>
              <div className="px-3 py-1 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg text-[10px] font-black uppercase tracking-widest">
                Statistik Tahunan
              </div>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#1e293b' : '#f1f5f9'} />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 600, fill: isDarkMode ? '#64748b' : '#94a3b8' }}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 600, fill: isDarkMode ? '#64748b' : '#94a3b8' }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: isDarkMode ? '#0f172a' : '#fff', 
                      borderRadius: '16px', 
                      border: 'none', 
                      boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                      color: isDarkMode ? '#fff' : '#000'
                    }}
                  />
                  <Bar 
                    dataKey="tempahan" 
                    fill="#10b981" 
                    radius={[8, 8, 0, 0]} 
                    barSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        <div className="space-y-8">
          {/* Comparison Chart */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white dark:bg-slate-900/80 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl backdrop-blur-sm"
          >
            <h3 className="font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
              <PieChart size={20} className="text-purple-500" />
              Kategori Pengguna
            </h3>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-xs font-bold mb-2">
                  <span className="text-slate-500 dark:text-slate-400 uppercase">Murid (QR Code)</span>
                  <span className="text-slate-900 dark:text-white">{comparison.murid}</span>
                </div>
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(comparison.murid / (comparison.murid + comparison.guru || 1)) * 100}%` }}
                    className="h-full bg-purple-500"
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold mb-2">
                  <span className="text-slate-500 dark:text-slate-400 uppercase">Guru (Tempahan Ruang)</span>
                  <span className="text-slate-900 dark:text-white">{comparison.guru}</span>
                </div>
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(comparison.guru / (comparison.murid + comparison.guru || 1)) * 100}%` }}
                    className="h-full bg-blue-500"
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Active Teachers List */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-slate-900/80 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl backdrop-blur-sm"
          >
            <h3 className="font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
              <Users size={20} className="text-amber-500" />
              Pengguna Aktif (Guru)
            </h3>
            <div className="space-y-4">
              {activeTeachers.length > 0 ? activeTeachers.map((teacher, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-700 dark:text-amber-400 font-bold text-xs">
                      {i + 1}
                    </div>
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-200 truncate max-w-[120px]">{teacher.name}</span>
                  </div>
                  <span className="text-xs font-black text-amber-600 dark:text-amber-400">{teacher.count} Tempahan</span>
                </div>
              )) : (
                <p className="text-xs text-slate-500 text-center py-4 italic">Tiada data tempahan ruang.</p>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
