import React, { useState, useEffect } from 'react';
import { Plus, Search, UserPlus, Mail, Phone, MapPin, MoreVertical, Shield, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { Member } from '../types';

export default function Membership({ isDarkMode }: { isDarkMode: boolean }) {
  const [members, setMembers] = useState<Member[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newMember, setNewMember] = useState<Partial<Member>>({
    peranan: 'MURID',
    statusAhli: 'AKTIF'
  });

  useEffect(() => {
    fetch('/api/members').then(res => res.json()).then(setMembers);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Generate ID based on role
    const year = new Date().getFullYear();
    const prefix = newMember.peranan === 'GURU' ? 'G' : (newMember.peranan === 'PENGAWAS_PSS' ? 'P' : 'M');
    
    // Find next number for this prefix
    const sameTypeMembers = members.filter(m => m.idAhli.startsWith(`${prefix}${year}/`));
    let nextNum = 1;
    if (sameTypeMembers.length > 0) {
      const numbers = sameTypeMembers.map(m => parseInt(m.idAhli.split('/')[1])).filter(n => !isNaN(n));
      if (numbers.length > 0) {
        nextNum = Math.max(...numbers) + 1;
      }
    }
    
    const idAhli = `${prefix}${year}/${nextNum.toString().padStart(3, '0')}`;
    
    const res = await fetch('/api/members', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        ...newMember, 
        idAhli, 
        tarikhDaftar: new Date().toLocaleDateString('en-GB'),
        barkodAhli: idAhli,
        qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${idAhli}`
      }),
    });
    if (res.ok) {
      setIsModalOpen(false);
      fetch('/api/members').then(res => res.json()).then(setMembers);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Cari ahli..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white rounded-xl text-sm font-bold hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
        >
          <UserPlus size={18} /> Daftar Ahli
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {members.filter(m => m.nama.toLowerCase().includes(searchTerm.toLowerCase())).map((member) => (
          <motion.div
            layout
            key={member.idAhli}
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm card-hover relative group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 font-bold text-lg">
                {member.nama.charAt(0)}
              </div>
              <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                member.peranan === 'GURU' ? 'bg-blue-100 text-blue-700' : 
                member.peranan === 'PENGAWAS_PSS' ? 'bg-emerald-100 text-emerald-700' :
                'bg-purple-100 text-purple-700'
              }`}>
                {member.peranan.replace('_', ' ')}
              </span>
            </div>
            
            <h4 className="font-bold text-slate-900 text-lg leading-tight mb-1">{member.nama}</h4>
            <p className="text-sm text-slate-500 mb-4">{member.kelasJawatan}</p>
            
            <div className="space-y-2 pt-4 border-t border-slate-50">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Mail size={14} /> {member.email || 'Tiada email'}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <CheckCircle size={14} className="text-emerald-500" /> Daftar: {member.tarikhDaftar}
              </div>
            </div>

            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <button className="p-2 text-slate-400 hover:text-slate-600 rounded-lg">
                <MoreVertical size={18} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden"
          >
            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">Pendaftaran Ahli Baharu</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-8 space-y-6">
              <Input label="Nama Penuh" value={newMember.nama} onChange={v => setNewMember({...newMember, nama: v})} required />
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Peranan</label>
                  <select 
                    value={newMember.peranan}
                    onChange={e => setNewMember({...newMember, peranan: e.target.value})}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="MURID">Murid</option>
                    <option value="PENGAWAS_PSS">Pengawas PSS</option>
                    <option value="GURU">Guru</option>
                    <option value="STAF">Staf</option>
                  </select>
                </div>
                <Input label="Kelas / Jawatan" value={newMember.kelasJawatan} onChange={v => setNewMember({...newMember, kelasJawatan: v})} required />
              </div>
              <Input label="Email" value={newMember.email} onChange={v => setNewMember({...newMember, email: v})} />
              
              <div className="mt-8 flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2 text-sm font-bold text-slate-500 hover:bg-slate-50 rounded-xl transition-colors">
                  Batal
                </button>
                <button type="submit" className="px-8 py-2 bg-emerald-500 text-white text-sm font-bold rounded-xl hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20">
                  Daftar Ahli
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function Input({ label, value, onChange, required }: { label: string, value?: string, onChange: (v: string) => void, required?: boolean }) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">{label}</label>
      <input
        type="text"
        required={required}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
      />
    </div>
  );
}

function X({ size, className }: { size: number, className?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>;
}
