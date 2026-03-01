import React, { useState, useEffect } from 'react';
import { Repeat, Search, User, Book as BookIcon, ArrowRight, CheckCircle, AlertCircle, Clock, History } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User as UserType, Book, Member } from '../types';

interface CirculationProps {
  user: UserType;
  isDarkMode: boolean;
}

export default function Circulation({ user, isDarkMode }: CirculationProps) {
  const [mode, setMode] = useState<'BORROW' | 'RETURN'>('BORROW');
  const [idAhli, setIdAhli] = useState('');
  const [barkodeBuku, setBarkodeBuku] = useState('');
  const [member, setMember] = useState<Member | null>(null);
  const [book, setBook] = useState<Book | null>(null);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [recentLoans, setRecentLoans] = useState<any[]>([]);

  useEffect(() => {
    fetchRecentLoans();
  }, []);

  const fetchRecentLoans = async () => {
    const res = await fetch('/api/reports/daily');
    const data = await res.json();
    setRecentLoans(data.loans.reverse());
  };

  const handleMemberSearch = async () => {
    if (!idAhli) return;
    try {
      const res = await fetch(`/api/members/lookup/${encodeURIComponent(idAhli)}`);
      if (res.ok) {
        const found = await res.json();
        setMember(found);
      } else {
        setStatus({ type: 'error', message: 'Ahli tidak dijumpai' });
        setTimeout(() => setStatus(null), 3000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleBookSearch = async () => {
    if (!barkodeBuku) return;
    try {
      const res = await fetch(`/api/books/lookup/${encodeURIComponent(barkodeBuku)}`);
      if (res.ok) {
        const found = await res.json();
        setBook(found);
      } else {
        setStatus({ type: 'error', message: 'Buku tidak dijumpai' });
        setTimeout(() => setStatus(null), 3000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleTransaction = async () => {
    if (mode === 'BORROW') {
      if (!member || !book) return;
      const res = await fetch('/api/borrow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idAhli: member.idAhli, barkodeBuku: book.barkode, petugas: user.username }),
      });
      const data = await res.json();
      if (data.success) {
        setStatus({ type: 'success', message: 'Pinjaman berjaya direkodkan!' });
        resetForm();
        fetchRecentLoans();
      } else {
        setStatus({ type: 'error', message: data.message });
      }
    } else {
      if (!barkodeBuku) return;
      const res = await fetch('/api/return', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ barkodeBuku }),
      });
      const data = await res.json();
      if (data.success) {
        const dendaMsg = data.denda > 0 ? ` (Denda: RM${data.denda.toFixed(2)})` : '';
        setStatus({ type: 'success', message: `Pemulangan berjaya direkodkan!${dendaMsg}` });
        resetForm();
        fetchRecentLoans();
      } else {
        setStatus({ type: 'error', message: data.message });
      }
    }
    setTimeout(() => setStatus(null), 3000);
  };

  const resetForm = () => {
    setIdAhli('');
    setBarkodeBuku('');
    setMember(null);
    setBook(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm w-fit">
        <button 
          onClick={() => { setMode('BORROW'); resetForm(); }}
          className={`px-8 py-2.5 rounded-xl text-sm font-bold transition-all ${
            mode === 'BORROW' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          Pinjaman
        </button>
        <button 
          onClick={() => { setMode('RETURN'); resetForm(); }}
          className={`px-8 py-2.5 rounded-xl text-sm font-bold transition-all ${
            mode === 'RETURN' ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/20' : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          Pemulangan
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8">
            <h3 className="text-xl font-bold text-slate-900 mb-8 flex items-center gap-2">
              <Repeat size={24} className={mode === 'BORROW' ? 'text-emerald-500' : 'text-blue-500'} />
              {mode === 'BORROW' ? 'Transaksi Pinjaman Bahan' : 'Transaksi Pemulangan Bahan'}
            </h3>

            <div className="space-y-8">
              {/* Member Section (only for borrow) */}
              {mode === 'BORROW' && (
                <div className="space-y-4">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Maklumat Ahli</label>
                  <div className="flex gap-3">
                    <div className="relative flex-1">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input
                        type="text"
                        placeholder="Imbas QR atau masukkan ID Ahli..."
                        value={idAhli}
                        onChange={(e) => setIdAhli(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleMemberSearch()}
                        className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <button 
                      onClick={handleMemberSearch}
                      className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors"
                    >
                      Semak
                    </button>
                  </div>

                  {member && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-4"
                    >
                      <div className="w-12 h-12 rounded-full bg-white border border-emerald-200 flex items-center justify-center text-emerald-600 font-bold">
                        {member.nama.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{member.nama}</p>
                        <p className="text-xs text-slate-500">{member.kelasJawatan} • {member.idAhli}</p>
                      </div>
                    </motion.div>
                  )}
                </div>
              )}

              {/* Book Section */}
              <div className="space-y-4">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Maklumat Bahan</label>
                <div className="flex gap-3">
                  <div className="relative flex-1">
                    <BookIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      type="text"
                      placeholder="Imbas Barkode atau masukkan No. Perolehan..."
                      value={barkodeBuku}
                      onChange={(e) => setBarkodeBuku(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (mode === 'BORROW' ? handleBookSearch() : handleTransaction())}
                      className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  {mode === 'BORROW' && (
                    <button 
                      onClick={handleBookSearch}
                      className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors"
                    >
                      Semak
                    </button>
                  )}
                </div>

                {book && mode === 'BORROW' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-blue-50 border border-blue-100 rounded-2xl flex items-center gap-4"
                  >
                    <div className="w-12 h-12 rounded-xl bg-white border border-blue-200 flex items-center justify-center text-blue-600">
                      <BookIcon size={24} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 line-clamp-1">{book.judul}</p>
                      <p className="text-xs text-slate-500">{book.nomborPerolehan} • {book.pengarang}</p>
                    </div>
                  </motion.div>
                )}
              </div>

              <div className="pt-6">
                <button 
                  onClick={handleTransaction}
                  disabled={mode === 'BORROW' ? (!member || !book) : !barkodeBuku}
                  className={`w-full py-4 rounded-2xl font-bold text-white shadow-xl transition-all flex items-center justify-center gap-2 group ${
                    mode === 'BORROW' 
                    ? 'bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-200 shadow-emerald-500/20' 
                    : 'bg-blue-500 hover:bg-blue-400 disabled:bg-slate-200 shadow-blue-500/20'
                  }`}
                >
                  {mode === 'BORROW' ? 'Sahkan Pinjaman' : 'Sahkan Pemulangan'}
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              <AnimatePresence>
                {status && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`p-4 rounded-2xl flex items-center gap-3 ${
                      status.type === 'success' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {status.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                    <p className="text-sm font-bold">{status.message}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <History size={20} className="text-slate-400" />
              Aktiviti Terkini
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto max-h-[600px] p-4 space-y-3">
            {recentLoans.map((loan, i) => (
              <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    loan.STATUS_PINJAMAN === 'DIPINJAM' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    {loan.STATUS_PINJAMAN}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">{loan.TARIKH_PINJAM}</span>
                </div>
                <p className="text-sm font-bold text-slate-900 line-clamp-1">{loan.JUDUL}</p>
                <p className="text-xs text-slate-500 mt-1">{loan.NAMA_AHLI}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
