import React, { useState, useEffect } from 'react';
import { UserCog, Plus, Shield, ShieldCheck, Trash2, Edit2, Search, Download, FileJson } from 'lucide-react';
import { motion } from 'motion/react';

export default function UserManagement({ isDarkMode }: { isDarkMode: boolean }) {
  const [users, setUsers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/users');
      const data = await res.json();
      setUsers(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackup = async (type: 'GURU' | 'ALL') => {
    try {
      const endpoint = type === 'GURU' ? '/api/users/export' : '/api/admin/backup';
      const res = await fetch(endpoint);
      const data = await res.json();
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup_${type.toLowerCase()}_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      alert('Gagal memuat turun backup.');
    }
  };

  const filteredUsers = users.filter(u => 
    u.NAMA_PENUH?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.USERNAME?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Cari pengguna..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full pl-11 pr-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-colors ${
              isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          />
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => handleBackup('ALL')}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-colors shadow-xl"
          >
            <Download size={18} className="text-emerald-400" /> Backup Semua Data
          </button>
          <button 
            onClick={() => handleBackup('GURU')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-400 transition-colors shadow-lg shadow-blue-500/20"
          >
            <FileJson size={18} /> Backup Data Guru
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white rounded-xl text-sm font-bold hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20">
            <Plus size={18} /> Tambah Pengguna
          </button>
        </div>
      </div>

      <div className={`rounded-2xl border shadow-sm overflow-hidden transition-colors ${
        isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
      }`}>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className={isDarkMode ? 'bg-slate-800/50 border-b border-slate-800' : 'bg-slate-50 border-b border-slate-200'}>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">ID Pengguna</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Nama Penuh</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Peranan</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Tindakan</th>
            </tr>
          </thead>
          <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800' : 'divide-slate-100'}`}>
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-500">Memuatkan data...</td>
              </tr>
            ) : filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-500">Tiada pengguna dijumpai.</td>
              </tr>
            ) : filteredUsers.map((u) => (
              <tr key={u.USERNAME} className={`transition-colors group ${isDarkMode ? 'hover:bg-slate-800/50' : 'hover:bg-slate-50/50'}`}>
                <td className="px-6 py-4 text-sm font-mono text-slate-500">{u.USERNAME}</td>
                <td className={`px-6 py-4 text-sm font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{u.NAMA_PENUH}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    {u.PERANAN === 'ADMIN' ? <ShieldCheck size={16} className="text-emerald-500" /> : <Shield size={16} className="text-blue-500" />}
                    <span className={`text-xs font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>{u.PERANAN}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                    u.STATUS === 'AKTIF' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {u.STATUS}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors">
                      <Edit2 size={16} />
                    </button>
                    <button className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
