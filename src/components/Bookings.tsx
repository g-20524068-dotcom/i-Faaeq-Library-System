import React, { useState, useEffect, useMemo } from 'react';
import { Calendar, Clock, MapPin, Package, Plus, CheckCircle, AlertCircle, Trash2, Users, X, ChevronLeft, ChevronRight, Download, FileJson } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User, BBMBooking, RoomBooking } from '../types';

interface BookingsProps {
  user: User;
  isDarkMode: boolean;
}

const DAYS = ['Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat'];
const TIME_SLOTS = Array.from({ length: 13 }, (_, i) => {
  const hour = 7 + Math.floor(i / 2);
  const min = (i % 2) * 30;
  return `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
});

export default function Bookings({ user, isDarkMode }: BookingsProps) {
  const [activeTab, setActiveTab] = useState<'BBM' | 'RUANG'>('BBM');
  const [bbmBookings, setBbmBookings] = useState<BBMBooking[]>([]);
  const [roomBookings, setRoomBookings] = useState<RoomBooking[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRuang, setSelectedRuang] = useState('PSS');
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const d = new Date();
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    return new Date(d.setDate(diff));
  });
  
  const [newBBM, setNewBBM] = useState<Partial<BBMBooking>>({
    jenis: 'BBM',
    status: 'PENDING'
  });
  const [newRoom, setNewRoom] = useState<Partial<RoomBooking>>({
    ruang: 'PSS',
    status: 'PENDING'
  });

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    const [bbmRes, roomRes] = await Promise.all([
      fetch('/api/bookings/bbm'),
      fetch('/api/bookings/ruang')
    ]);
    setBbmBookings(await bbmRes.json());
    setRoomBookings(await roomRes.json());
  };

  const handleDelete = async (id: number, type: 'BBM' | 'RUANG') => {
    if (!window.confirm('Adakah anda pasti ingin membuang tempahan ini?')) return;
    
    const endpoint = type === 'BBM' ? `/api/bookings/bbm/${id}` : `/api/bookings/ruang/${id}`;
    const res = await fetch(endpoint, { method: 'DELETE' });
    
    if (res.ok) {
      fetchBookings();
    } else {
      alert('Gagal membuang tempahan.');
    }
  };

  const handleBackup = async (type: 'GURU' | 'BOOKINGS') => {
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const endpoint = activeTab === 'BBM' ? '/api/bookings/bbm' : '/api/bookings/ruang';
    const payload = activeTab === 'BBM' 
      ? { ...newBBM, email: user.username, nama: user.nama_penuh, jumlah: newBBM.jumlah || 1 }
      : { ...newRoom, email: user.username, nama: user.nama_penuh };

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setIsModalOpen(false);
      fetchBookings();
    } else {
      const data = await res.json();
      alert(data.message);
    }
  };

  const weekDates = useMemo(() => {
    return Array.from({ length: 5 }, (_, i) => {
      const d = new Date(currentWeekStart);
      d.setDate(d.getDate() + i);
      return d.toISOString().split('T')[0];
    });
  }, [currentWeekStart]);

  const getBookingForSlot = (date: string, time: string) => {
    return roomBookings.find(b => 
      b.RUANG === selectedRuang && 
      b.TARIKH_GUNA === date && 
      b.MASA_MULA <= time && 
      b.MASA_TAMAT > time
    );
  };

  const handleSlotClick = (date: string, time: string) => {
    const existing = getBookingForSlot(date, time);
    if (existing) return;

    const [h, m] = time.split(':').map(Number);
    const endM = m + 30;
    const endH = h + Math.floor(endM / 60);
    const endTime = `${endH.toString().padStart(2, '0')}:${(endM % 60).toString().padStart(2, '0')}`;

    setActiveTab('RUANG');
    setNewRoom({
      ...newRoom,
      ruang: selectedRuang,
      tarikh: date,
      mula: time,
      tamat: endTime
    });
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex bg-white dark:bg-slate-900 p-1 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm w-fit">
          <button 
            onClick={() => setActiveTab('BBM')}
            className={`px-8 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'BBM' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            Tempahan BBM
          </button>
          <button 
            onClick={() => setActiveTab('RUANG')}
            className={`px-8 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'RUANG' ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/20' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            Tempahan Ruang
          </button>
        </div>
        
        <div className="flex items-center gap-3">
          {user.peranan === 'ADMIN' && (
            <div className="flex items-center gap-2">
              <button 
                onClick={() => handleBackup('GURU')}
                className="flex items-center gap-2 px-4 py-2.5 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-400 transition-all shadow-lg shadow-blue-500/20"
                title="Backup Data Guru"
              >
                <FileJson size={18} /> <span className="hidden sm:inline">Backup Guru</span>
              </button>
              <button 
                onClick={() => handleBackup('BOOKINGS')}
                className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 text-white rounded-xl text-sm font-bold hover:bg-slate-700 transition-all shadow-lg"
                title="Backup Semua Tempahan"
              >
                <Download size={18} /> <span className="hidden sm:inline">Backup Tempahan</span>
              </button>
            </div>
          )}
          <button 
            onClick={() => {
              setNewBBM({ jenis: 'BBM', status: 'PENDING' });
              setNewRoom({ ruang: selectedRuang, status: 'PENDING' });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-colors shadow-xl"
          >
            <Plus size={18} /> Tempahan Baharu
          </button>
        </div>
      </div>

      {activeTab === 'RUANG' ? (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center gap-2">
              <select 
                value={selectedRuang}
                onChange={(e) => setSelectedRuang(e.target.value)}
                className="bg-slate-100 dark:bg-slate-800 border-none rounded-xl px-4 py-2 text-sm font-bold text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-blue-500"
              >
                <option value="PSS">Pusat Sumber</option>
                <option value="BILIK_TAYANGAN">Bilik Tayangan</option>
              </select>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => {
                  const d = new Date(currentWeekStart);
                  d.setDate(d.getDate() - 7);
                  setCurrentWeekStart(d);
                }}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500"
              >
                <ChevronLeft size={20} />
              </button>
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                Minggu: {new Date(weekDates[0]).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short' })} - {new Date(weekDates[4]).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
              <button 
                onClick={() => {
                  const d = new Date(currentWeekStart);
                  d.setDate(d.getDate() + 7);
                  setCurrentWeekStart(d);
                }}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                    <th className="p-4 text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest border-r border-slate-200 dark:border-slate-800 w-24">Masa</th>
                    {DAYS.map((day, i) => (
                      <th key={day} className="p-4 text-center border-r border-slate-200 dark:border-slate-800 last:border-r-0">
                        <p className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{day}</p>
                        <p className="text-sm font-bold text-slate-700 dark:text-slate-200 mt-1">{new Date(weekDates[i]).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short' })}</p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {TIME_SLOTS.map((time) => (
                    <tr key={time} className="border-b border-slate-100 dark:border-slate-800 last:border-b-0">
                      <td className="p-3 text-center border-r border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
                        <span className="text-[10px] font-black text-slate-500 dark:text-slate-400">{time}</span>
                      </td>
                      {weekDates.map((date) => {
                        const booking = getBookingForSlot(date, time);
                        return (
                          <td 
                            key={`${date}-${time}`}
                            onClick={() => handleSlotClick(date, time)}
                            className={`p-1 border-r border-slate-100 dark:border-slate-800 last:border-r-0 min-h-[60px] relative group cursor-pointer transition-colors ${booking ? '' : 'hover:bg-blue-50/30 dark:hover:bg-blue-900/10'}`}
                          >
                            {booking ? (
                              <div className="bg-blue-500 text-white p-2 rounded-xl text-[10px] shadow-lg shadow-blue-500/20 h-full flex flex-col justify-center relative group/booking">
                                <p className="font-black leading-tight uppercase truncate">{booking.NAMA_GURU}</p>
                                <p className="opacity-80 font-bold mt-0.5 truncate">{booking.AKTIVITI}</p>
                                {user.peranan === 'ADMIN' && (
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDelete(booking.ID_TEMPAHAN, 'RUANG');
                                    }}
                                    className="absolute -top-1 -right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover/booking:opacity-100 transition-opacity shadow-lg"
                                  >
                                    <X size={10} />
                                  </button>
                                )}
                              </div>
                            ) : (
                              <div className="h-full min-h-[40px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Plus size={14} className="text-blue-300 dark:text-blue-700" />
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bbmBookings.map((booking) => (
            <div key={booking.ID_TEMPAHAN}>
              <BookingCard booking={booking} type="BBM" isAdmin={user.peranan === 'ADMIN'} onDelete={() => handleDelete(booking.ID_TEMPAHAN, 'BBM')} />
            </div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800"
            >
              <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  Tempahan {activeTab === 'BBM' ? 'Bahan Bantu Mengajar' : 'Ruang PSS'}
                </h3>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleSave} className="p-8 space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <Input label="Tarikh Guna" type="date" value={activeTab === 'BBM' ? newBBM.tarikh : newRoom.tarikh} onChange={v => activeTab === 'BBM' ? setNewBBM({...newBBM, tarikh: v}) : setNewRoom({...newRoom, tarikh: v})} required isDarkMode={isDarkMode} />
                  <div className="grid grid-cols-2 gap-2">
                    <Input label="Mula" type="time" value={activeTab === 'BBM' ? newBBM.mula : newRoom.mula} onChange={v => activeTab === 'BBM' ? setNewBBM({...newBBM, mula: v}) : setNewRoom({...newRoom, mula: v})} required isDarkMode={isDarkMode} />
                    <Input label="Tamat" type="time" value={activeTab === 'BBM' ? newBBM.tamat : newRoom.tamat} onChange={v => activeTab === 'BBM' ? setNewBBM({...newBBM, tamat: v}) : setNewRoom({...newRoom, tamat: v})} required isDarkMode={isDarkMode} />
                  </div>
                </div>

                {activeTab === 'BBM' ? (
                  <>
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Jenis Bahan</label>
                        <select 
                          value={newBBM.jenis}
                          onChange={e => setNewBBM({...newBBM, jenis: e.target.value})}
                          className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        >
                          <option value="BBM">Bahan Bantu Mengajar</option>
                          <option value="RUJUKAN">Buku Rujukan</option>
                          <option value="LAIN-LAIN">Lain-lain</option>
                        </select>
                      </div>
                      <Input label="Jumlah Bahan" type="number" value={newBBM.jumlah?.toString()} onChange={v => setNewBBM({...newBBM, jumlah: parseInt(v)})} required isDarkMode={isDarkMode} />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Senarai Bahan</label>
                      <textarea 
                        value={newBBM.senarai}
                        onChange={e => setNewBBM({...newBBM, senarai: e.target.value})}
                        className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 h-24"
                        placeholder="Nyatakan bahan yang diperlukan..."
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Ruang</label>
                        <select 
                          value={newRoom.ruang}
                          onChange={e => setNewRoom({...newRoom, ruang: e.target.value})}
                          className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="PSS">Pusat Sumber</option>
                          <option value="BILIK_TAYANGAN">Bilik Tayangan</option>
                        </select>
                      </div>
                      <Input label="Kelas" value={newRoom.kelas} onChange={v => setNewRoom({...newRoom, kelas: v})} required isDarkMode={isDarkMode} />
                    </div>
                    <Input label="Aktiviti" value={newRoom.aktiviti} onChange={v => setNewRoom({...newRoom, aktiviti: v})} required isDarkMode={isDarkMode} />
                  </>
                )}
                
                <div className="mt-8 flex justify-end gap-3">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2 text-sm font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors">
                    Batal
                  </button>
                  <button type="submit" className={`px-8 py-2 text-white text-sm font-bold rounded-xl transition-colors shadow-lg ${activeTab === 'BBM' ? 'bg-emerald-500 hover:bg-emerald-400 shadow-emerald-500/20' : 'bg-blue-500 hover:bg-blue-400 shadow-blue-500/20'}`}>
                    Hantar Tempahan
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function BookingCard({ booking, type, isAdmin, onDelete }: { booking: any, type: 'BBM' | 'RUANG', isAdmin?: boolean, onDelete?: () => void }) {
  return (
    <motion.div 
      layout
      className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm card-hover relative group"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`p-2 rounded-lg ${type === 'BBM' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400' : 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'}`}>
          {type === 'BBM' ? <Package size={20} /> : <MapPin size={20} />}
        </div>
        <div className="flex items-center gap-2">
          {isAdmin && (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.();
              }}
              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
              title="Buang Tempahan"
            >
              <Trash2 size={16} />
            </button>
          )}
          <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
            booking.STATUS === 'APPROVED' ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300' : 
            booking.STATUS === 'REJECTED' ? 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300' : 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300'
          }`}>
            {booking.STATUS || 'PENDING'}
          </span>
        </div>
      </div>

      <h4 className="font-bold text-slate-900 dark:text-white mb-1">{booking.NAMA_GURU}</h4>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">{type === 'BBM' ? `${booking.JENIS_BAHAN} (${booking.JUMLAH_BAHAN || 1} unit)` : booking.RUANG}</p>

      <div className="space-y-2 pt-4 border-t border-slate-50 dark:border-slate-800">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Calendar size={14} /> {booking.TARIKH_GUNA}
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Clock size={14} /> {booking.MASA_MULA} - {booking.MASA_TAMAT}
        </div>
        {type === 'RUANG' && (
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Users size={14} /> {booking.KELAS}
          </div>
        )}
      </div>
    </motion.div>
  );
}

function Input({ label, value, onChange, required, type = 'text', isDarkMode }: { label: string, value?: string, onChange: (v: string) => void, required?: boolean, type?: string, isDarkMode?: boolean }) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">{label}</label>
      <input
        type={type}
        required={required}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
      />
    </div>
  );
}

