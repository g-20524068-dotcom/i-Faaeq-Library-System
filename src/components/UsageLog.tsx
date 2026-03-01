import React, { useState, useEffect } from 'react';
import { QrCode, Search, History, Clock, User, CheckCircle, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import QrScanner from 'react-qr-scanner';
import { User as UserType, Member } from '../types';

interface UsageLogProps {
  user: UserType;
  isDarkMode: boolean;
}

export default function UsageLog({ user, isDarkMode }: UsageLogProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [logs, setLogs] = useState<any[]>([]);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    const res = await fetch('/api/reports/daily');
    const data = await res.json();
    setLogs(data.usage.reverse());
  };

  const handleScan = async (data: any) => {
    if (data && !isScanning) return; // Prevent multiple scans
    if (data) {
      const idAhli = data.text;
      setIsScanning(false);
      
      try {
        // Fetch member info
        const membersRes = await fetch('/api/members');
        const members = await membersRes.json();
        const member = members.find((m: Member) => m.idAhli === idAhli);

        if (member) {
          const logData = {
            tarikh: new Date().toLocaleDateString('en-GB'),
            masa: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
            idAhli: member.idAhli,
            nama: member.nama,
            kelas: member.kelasJawatan,
            aktiviti: 'Kunjungan PSS',
            peranti: user.username,
            catatan: 'Daftar masuk QR'
          };

          const res = await fetch('/api/usage', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(logData),
          });

          if (res.ok) {
            setStatus({ type: 'success', message: `Selamat Datang, ${member.nama}!` });
            fetchLogs();
          }
        } else {
          setStatus({ type: 'error', message: 'ID Ahli tidak sah atau tidak dijumpai.' });
        }
      } catch (e) {
        setStatus({ type: 'error', message: 'Ralat sistem. Sila cuba lagi.' });
      }

      setTimeout(() => setStatus(null), 3000);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Scanner Section */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <QrCode size={20} className="text-emerald-500" />
                Imbasan QR Kehadiran
              </h3>
              <button 
                onClick={() => setIsScanning(!isScanning)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                  isScanning ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' : 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {isScanning ? 'Berhenti' : 'Mula Imbas'}
              </button>
            </div>
            
            <div className="aspect-square bg-slate-900 relative">
              {isScanning ? (
                <QrScanner
                  delay={300}
                  onError={(err: any) => console.error(err)}
                  onScan={handleScan}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500">
                  <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center mb-4">
                    <QrCode size={40} />
                  </div>
                  <p className="text-sm">Klik 'Mula Imbas' untuk mengaktifkan kamera</p>
                </div>
              )}
              
              {/* Scanner Overlay */}
              {isScanning && (
                <div className="absolute inset-0 border-[40px] border-black/40 pointer-events-none">
                  <div className="w-full h-full border-2 border-emerald-500/50 relative">
                    <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-500" />
                    <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-500" />
                    <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-500" />
                    <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-500" />
                    <motion.div 
                      animate={{ top: ['0%', '100%', '0%'] }}
                      transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                      className="absolute left-0 w-full h-0.5 bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.8)]"
                    />
                  </div>
                </div>
              )}

              <AnimatePresence>
                {status && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className={`absolute bottom-8 left-8 right-8 p-4 rounded-2xl flex items-center gap-3 shadow-xl ${
                      status.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
                    }`}
                  >
                    {status.type === 'success' ? <CheckCircle size={24} /> : <AlertCircle size={24} />}
                    <p className="font-bold text-sm">{status.message}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="bg-slate-900 rounded-3xl p-6 text-white">
            <h4 className="font-bold mb-4 flex items-center gap-2">
              <Clock size={18} className="text-emerald-400" />
              Panduan Penggunaan
            </h4>
            <ol className="space-y-3 text-sm text-slate-400 list-decimal list-inside">
              <li>Pastikan pencahayaan mencukupi.</li>
              <li>Halakan kod QR ahli ke tengah kotak imbasan.</li>
              <li>Tunggu sehingga bunyi 'beep' atau mesej berjaya muncul.</li>
              <li>Kehadiran akan direkodkan secara automatik ke dalam sistem.</li>
            </ol>
          </div>
        </div>

        {/* Logs Section */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <History size={20} className="text-blue-500" />
              Log Kehadiran Hari Ini
            </h3>
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">{logs.length} Rekod</span>
          </div>
          <div className="flex-1 overflow-y-auto max-h-[600px] p-4 space-y-3">
            {logs.length > 0 ? logs.map((log, i) => (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                key={log.ID_REKOD}
                className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800"
              >
                <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400 dark:text-slate-500 shrink-0">
                  <User size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-900 dark:text-white truncate">{log.NAMA}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{log.KELAS} • {log.AKTIVITI}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{log.MASA}</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase">{log.TARIKH}</p>
                </div>
              </motion.div>
            )) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 py-20">
                <History size={48} className="mb-4 opacity-20" />
                <p>Tiada rekod kehadiran hari ini</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
