import React, { useState } from 'react';
import { Library, LogIn, Mail, User, Lock, AlertCircle, Search, Heart, Code, Sparkles, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { User as UserType } from '../types';

interface LoginProps {
  onLogin: (user: UserType) => void;
  onPublicOpac: () => void;
}

export default function Login({ onLogin, onPublicOpac }: LoginProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    try {
      if (isRegistering) {
        const res = await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password, nama_penuh: fullName }),
        });
        const data = await res.json();
        if (data.success) {
          setSuccess(data.message);
          setIsRegistering(false);
          setPassword('');
        } else {
          setError(data.message);
        }
      } else {
        const res = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password }),
        });

        const data = await res.json();
        if (data.success) {
          onLogin(data.user);
        } else {
          setError(data.message || 'Log masuk gagal. Sila semak semula.');
        }
      }
    } catch (err) {
      setError('Ralat sambungan pelayan.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-slate-950">
      {/* Background Image with 40% Transparency */}
      <div 
        className="absolute inset-0 z-0 pointer-events-none opacity-40"
        style={{
          backgroundImage: `url('https://lh3.googleusercontent.com/d/10yLaPHSbSUnCyxGX26QX2j20YEvVw3bG')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md z-10"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center gap-4 mb-6 p-3 bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 shadow-2xl">
            <div className="w-20 h-20 rounded-2xl bg-white shadow-xl p-2">
              <img 
                src="https://lh3.googleusercontent.com/d/1xaKnyLSRcx1-LVk6ba5ASej47kAqBm81" 
                alt="Logo Sekolah" 
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="w-px h-12 bg-white/20" />
            <div className="w-20 h-20 rounded-2xl bg-white shadow-xl p-2">
              <img 
                src="https://lh3.googleusercontent.com/d/1WqrnlB1FRCM3opO51pAoO6n0gFI6-uzT" 
                alt="Logo PSS" 
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight leading-tight uppercase">
            I-Faaeq Library System
          </h1>
          <p className="text-slate-400 mt-3 text-sm font-medium">
            SK Lubok Temiang, WP Labuan
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl mb-8">
          <div className="flex gap-4 mb-8 p-1 bg-slate-800 rounded-xl">
            <button 
              onClick={() => { setIsRegistering(false); setError(''); setSuccess(''); }}
              className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${!isRegistering ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-slate-400 hover:text-white'}`}
            >
              Log Masuk
            </button>
            <button 
              onClick={() => { setIsRegistering(true); setError(''); setSuccess(''); }}
              className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${isRegistering ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-slate-400 hover:text-white'}`}
            >
              Daftar Guru
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {isRegistering && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-6"
              >
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Nama Penuh Guru</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
                      <User size={18} />
                    </div>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="block w-full pl-11 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                      placeholder="Contoh: Ahmad bin Abu"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">ID Pengguna / Email DELIMa</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
                  <Mail size={18} />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  placeholder="Contoh: g-xxxx@moe-dl.edu.my"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Kata Laluan</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
                  <Lock size={18} />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  placeholder="••••••••"
                />
              </div>
              {!isRegistering && (
                <p className="text-xs text-slate-500 mt-2 italic">
                  * Guru DELIMa yang belum berdaftar boleh menggunakan simulasi (tanpa kata laluan).
                </p>
              )}
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-2 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm"
              >
                <AlertCircle size={18} />
                {error}
              </motion.div>
            )}

            {success && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-2 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-sm"
              >
                <CheckCircle size={18} />
                {success}
              </motion.div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-800 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 group"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>{isRegistering ? 'Daftar Sekarang' : 'Log Masuk'}</span>
                  <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>

            {!isRegistering && (
              <>
                <div className="relative py-2">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-800"></div>
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-slate-900 px-2 text-slate-500">Atau</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onPublicOpac}
                  className="w-full py-3 px-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl border border-slate-700 transition-all flex items-center justify-center gap-2 group"
                >
                  <Search size={18} className="text-emerald-400" />
                  <span>Carian Buku (OPAC)</span>
                </button>
              </>
            )}
          </form>
        </div>

        <footer className="text-center text-slate-500">
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles size={14} className="text-emerald-500" />
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Sistem Automasi Perpustakaan</p>
              <Sparkles size={14} className="text-emerald-500" />
            </div>
            <p className="text-xs font-bold flex items-center justify-center gap-1.5 flex-wrap text-slate-400">
              <span>Dihasilkan oleh</span>
              <span className="text-emerald-500">Cikgu Sofi</span>
              <span className="opacity-50">•</span>
              <span>Guru Perpustakaan dan Media</span>
              <span className="opacity-50">•</span>
              <span>Pusat Sumber Al-Faaeq</span>
              <span className="opacity-50">•</span>
              <span>SK Lubok Temiang</span>
              <span className="opacity-50">•</span>
              <span className="text-white">2026</span>
            </p>
            <div className="flex items-center gap-4 mt-2 opacity-30">
              <Heart size={14} />
              <Code size={14} />
              <Library size={14} />
            </div>
          </div>
        </footer>
      </motion.div>
    </div>
  );
}

function ChevronRight({ size, className }: { size: number, className?: string }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="m9 18 6-6-6-6"/>
    </svg>
  );
}
