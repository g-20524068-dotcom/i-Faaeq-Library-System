import React, { useState, useEffect, useRef } from 'react';
import { QrCode, Download, Printer, Search, User, CheckSquare, Square } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import Barcode from 'react-barcode';
import { motion } from 'motion/react';
import { Member } from '../types';

export default function QRCard({ isDarkMode }: { isDarkMode: boolean }) {
  const [members, setMembers] = useState<Member[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/members').then(res => res.json()).then(setMembers);
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const toggleMemberSelection = (id: string) => {
    setSelectedMembers(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    if (selectedMembers.length === members.length) {
      setSelectedMembers([]);
    } else {
      setSelectedMembers(members.map(m => m.idAhli));
    }
  };

  const schoolLogo = "https://lh3.googleusercontent.com/d/1xaKnyLSRcx1-LVk6ba5ASej47kAqBm81";
  const pssLogo = "https://lh3.googleusercontent.com/d/1WqrnlB1FRCM3opO51pAoO6n0gFI6-uzT";

  const CardComponent = ({ member, side, isPreview = false }: { member: Member, side: 'front' | 'back', isPreview?: boolean }) => (
    <div 
      className={`bg-white rounded-xl shadow-2xl relative overflow-hidden border border-slate-200 flex flex-col p-0 mx-auto print-card ${isPreview ? 'scale-125 md:scale-150 my-12' : ''}`}
      style={{ 
        width: '85.6mm', 
        height: '53.98mm', 
        boxSizing: 'border-box',
        backgroundColor: 'white'
      }}
    >
      {side === 'front' ? (
        <>
          {/* Top Banner */}
          <div className="absolute top-0 left-0 bg-[#006837] text-white px-6 py-1.5 rounded-br-[30px] z-10 shadow-sm">
            <p className="text-[12px] font-black tracking-tight">KAD AHLI PSS</p>
          </div>

          {/* School Info Top Right */}
          <div className="absolute top-2 right-3 flex items-center gap-2 text-right">
            <div className="leading-none">
              <p className="text-[7px] font-black text-slate-800 uppercase">Pusat Sumber Al-Faaeq</p>
              <p className="text-[6px] font-bold text-slate-600 uppercase">SK Lubok Temiang</p>
              <p className="text-[6px] font-bold text-slate-600 uppercase">WP Labuan</p>
            </div>
            <img src={pssLogo} className="w-7 h-7 object-contain" referrerPolicy="no-referrer" />
          </div>

          {/* Main Content Area */}
          <div className="flex-1 mt-10 px-4 flex items-center gap-4">
            {/* School Logo Shield */}
            <div className="w-24 h-24 border-2 border-[#006837] rounded-2xl p-1.5 bg-white/50 backdrop-blur-sm flex items-center justify-center">
              <img src={schoolLogo} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
            </div>

            {/* Member Details */}
            <div className="flex-1 space-y-1">
              <div className="flex items-start">
                <p className="text-[9px] font-bold text-slate-800 w-16 shrink-0">NAME</p>
                <p className="text-[9px] font-bold text-slate-800 mr-2">:</p>
                <p className="text-[9px] font-black text-slate-900 uppercase line-clamp-2 leading-tight">{member.nama}</p>
              </div>
              <div className="flex items-center">
                <p className="text-[9px] font-bold text-slate-800 w-16 shrink-0">ID AHLI</p>
                <p className="text-[9px] font-bold text-slate-800 mr-2">:</p>
                <p className="text-[9px] font-black text-slate-900 uppercase">{member.idAhli}</p>
              </div>
              <div className="flex items-center">
                <p className="text-[9px] font-bold text-slate-800 w-16 shrink-0">ID DELIMA</p>
                <p className="text-[9px] font-bold text-slate-800 mr-2">:</p>
                <p className="text-[9px] font-black text-slate-900 uppercase truncate">{member.email || '-'}</p>
              </div>
              
              {/* Signature/Empty Box */}
              <div className="mt-1 w-full h-5 border-2 border-[#006837] rounded-lg bg-white/30" />
            </div>
          </div>

          {/* Barcode Bottom Left */}
          <div className="absolute bottom-3 left-4 bg-white/80 backdrop-blur-sm p-0.5 rounded border border-slate-100">
            <Barcode 
              value={member.idAhli} 
              height={18} 
              width={0.7} 
              fontSize={6}
              margin={0}
              displayValue={false}
            />
          </div>
        </>
      ) : (
        <>
          {/* Top Banner */}
          <div className="absolute top-0 left-0 bg-[#006837] w-1/2 h-6 rounded-br-[30px] shadow-sm" />

          {/* QR Code Top Right */}
          <div className="absolute top-3 right-4 flex flex-col items-center">
            <div className="bg-white p-1 rounded-lg shadow-sm border border-slate-100 relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-black text-white text-[5px] px-1 rounded font-bold">SCAN ME</div>
              <QRCodeSVG value={member.idAhli} size={40} />
              {/* Corner marks */}
              <div className="absolute -top-1 -left-1 w-2 h-2 border-t border-l border-slate-400" />
              <div className="absolute -top-1 -right-1 w-2 h-2 border-t border-r border-slate-400" />
              <div className="absolute -bottom-1 -left-1 w-2 h-2 border-b border-l border-slate-400" />
              <div className="absolute -bottom-1 -right-1 w-2 h-2 border-b border-r border-slate-400" />
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 mt-20 px-8 space-y-2">
            <ul className="text-[8px] font-bold text-slate-700 space-y-1.5 list-disc">
              <li>Kad ini hendaklah ditunjukkan apabila meminjam buku dari Pusat Sumber.</li>
              <li>Kad ini tidak boleh dipindah milik atau dipinjamkan.</li>
              <li>Sesiapa yang menjumpai kad ini dikehendaki menyerahkannya kepada:</li>
            </ul>

            <div className="pt-2 text-center">
              <p className="text-[10px] font-black text-slate-900 uppercase leading-tight">PUSAT SUMBER AL-FAAEQ</p>
              <p className="text-[9px] font-black text-slate-800 uppercase">SK LUBOK TEMIANG, WP LABUAN</p>
            </div>
          </div>
        </>
      )}

      {/* Bottom Decoration */}
      <div className="absolute bottom-0 right-0 w-full h-6 flex items-end justify-end px-4 pb-1 gap-1">
        <div className="h-1.5 w-16 bg-[#006837] rounded-full" />
        <div className="h-1.5 w-8 bg-[#006837] rounded-full" />
        <div className="h-1.5 w-1.5 bg-[#006837] rounded-full" />
        <div className="h-1.5 w-1.5 bg-[#006837] rounded-full" />
        <div className="h-4 w-12 bg-[#006837] rounded-t-xl flex items-center justify-center gap-1 px-1">
          <div className="w-1.5 h-1.5 border border-white rounded-full" />
          <div className="w-2 h-2 border-2 border-white rounded-full" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Member Selection */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 no-print">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-800 dark:text-white">Pilih Ahli</h3>
            <button 
              onClick={selectAll}
              className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
            >
              {selectedMembers.length === members.length ? 'Batal Semua' : 'Pilih Semua'}
            </button>
          </div>
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Cari nama..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:text-white"
            />
          </div>
          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
            {members.filter(m => m.nama.toLowerCase().includes(searchTerm.toLowerCase())).map((member) => (
              <div
                key={member.idAhli}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer ${
                  selectedMember?.idAhli === member.idAhli 
                  ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 border' 
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800 border border-transparent'
                }`}
                onClick={() => setSelectedMember(member)}
              >
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMemberSelection(member.idAhli);
                  }}
                  className="text-emerald-600"
                >
                  {selectedMembers.includes(member.idAhli) ? <CheckSquare size={20} /> : <Square size={20} />}
                </button>
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{member.nama}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{member.kelasJawatan}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Card Preview */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-8 flex flex-col items-center">
            {selectedMember ? (
              <div className="space-y-8 w-full max-w-2xl">
                <div 
                  className="grid grid-cols-1 md:grid-cols-2 gap-8 cursor-zoom-in hover:opacity-95 transition-opacity" 
                  ref={cardRef}
                  onClick={() => setIsPreviewModalOpen(true)}
                >
                  {/* FRONT SIDE */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center no-print">Muka Depan (Klik untuk Preview Penuh)</p>
                    <CardComponent member={selectedMember} side="front" />
                  </div>

                  {/* BACK SIDE */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center no-print">Muka Belakang (Klik untuk Preview Penuh)</p>
                    <CardComponent member={selectedMember} side="back" />
                  </div>
                </div>

                <div className="flex gap-4 no-print">
                  <button 
                    onClick={handlePrint}
                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors shadow-lg"
                  >
                    <Printer size={18} /> {selectedMembers.length > 1 ? `Cetak ${selectedMembers.length} Kad` : 'Cetak Kad'}
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-2 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                    <Download size={18} /> Simpan Imej
                  </button>
                </div>
              </div>
            ) : (
              <div className="h-[300px] flex flex-col items-center justify-center text-slate-400 text-center">
                <div className="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center mb-4">
                  <QrCode size={40} />
                </div>
                <p className="font-medium">Sila pilih ahli untuk menjana kad</p>
                <p className="text-sm">Kad ahli akan dipaparkan di sini</p>
              </div>
            )}
          </div>

          <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-6 no-print">
            <h4 className="text-emerald-800 font-bold mb-2 flex items-center gap-2">
              <User size={18} /> Maklumat Kad
            </h4>
            <ul className="text-sm text-emerald-700 space-y-2 list-disc list-inside">
              <li>Kad ini bersaiz standard ID-1 (**85.6mm x 53.98mm**).</li>
              <li>Kad ini dilengkapi dengan **Kod QR** dan **Barkod**.</li>
              <li>Barkod memudahkan urusan pinjaman/pemulangan menggunakan pengimbas.</li>
              <li>Kod QR digunakan untuk pengesahan identiti pantas.</li>
              <li>Anda boleh memilih ramai ahli untuk **cetakan pukal** pada kertas A4.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bulk Print Container - Hidden on screen, visible on print */}
      <div className="hidden print:block print-container">
        <div className="grid grid-cols-2 gap-y-8 gap-x-4">
          {selectedMembers.length > 0 ? (
            members
              .filter(m => selectedMembers.includes(m.idAhli))
              .map(member => (
                <React.Fragment key={member.idAhli}>
                  <CardComponent member={member} side="front" />
                  <CardComponent member={member} side="back" />
                </React.Fragment>
              ))
          ) : selectedMember && (
            <>
              <CardComponent member={selectedMember} side="front" />
              <CardComponent member={selectedMember} side="back" />
            </>
          )}
        </div>
      </div>

      {/* Full Preview Modal */}
      {isPreviewModalOpen && selectedMember && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/90 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-4xl flex flex-col items-center gap-12 py-12">
            <button 
              onClick={() => setIsPreviewModalOpen(false)}
              className="absolute top-0 right-0 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors"
            >
              <QrCode size={32} className="rotate-45" />
            </button>
            
            <div className="space-y-4 w-full flex flex-col items-center">
              <h3 className="text-white font-black uppercase tracking-[0.2em] text-sm">Pratonton Muka Depan</h3>
              <CardComponent member={selectedMember} side="front" isPreview={true} />
            </div>

            <div className="space-y-4 w-full flex flex-col items-center">
              <h3 className="text-white font-black uppercase tracking-[0.2em] text-sm">Pratonton Muka Belakang</h3>
              <CardComponent member={selectedMember} side="back" isPreview={true} />
            </div>

            <button 
              onClick={() => setIsPreviewModalOpen(false)}
              className="mt-8 px-12 py-4 bg-emerald-500 text-white font-black rounded-2xl shadow-2xl shadow-emerald-500/40 hover:bg-emerald-400 transition-all uppercase tracking-widest"
            >
              Tutup Pratonton
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
