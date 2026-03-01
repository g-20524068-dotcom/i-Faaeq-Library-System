import React from 'react';
import Barcode from 'react-barcode';
import { Printer, X } from 'lucide-react';
import { Book } from '../types';
import { motion } from 'motion/react';

interface BookLabelsProps {
  book: Book;
  onClose: () => void;
}

export default function BookLabels({ book, onClose }: BookLabelsProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden"
      >
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-xl font-bold text-slate-900">Jana Label Buku</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={24} />
          </button>
        </div>

        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Version 1: Spine Label */}
          <div className="space-y-4">
            <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest">Versi 1: Label Tulang Buku</h4>
            <div className="p-8 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center">
              <div className="w-[4cm] h-[2cm] bg-white border border-black flex flex-col items-center justify-center p-2 text-center shadow-sm">
                <p className="text-lg font-black leading-none">{book.noKelas || book.nomborPanggilan}</p>
                <div className="w-full h-px bg-black my-1" />
                <p className="text-sm font-bold leading-none uppercase">{book.katalog || book.pengarang?.substring(0, 3)}</p>
              </div>
            </div>
            <p className="text-xs text-slate-500 italic text-center">Saiz standard untuk tulang buku (4cm x 2cm)</p>
          </div>

          {/* Version 2: Inside Label */}
          <div className="space-y-4">
            <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest">Versi 2: Label Dalam Buku</h4>
            <div className="p-6 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center">
              <div className="w-[8cm] bg-white border border-black p-3 shadow-sm">
                <div className="flex justify-between items-start mb-2">
                  <div className="space-y-1">
                    <div className="flex gap-2">
                      <span className="text-[8px] font-bold text-slate-400 w-20 uppercase">No. Perolehan:</span>
                      <span className="text-[10px] font-black">{book.nomborPerolehan}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-[8px] font-bold text-slate-400 w-20 uppercase">Judul:</span>
                      <span className="text-[10px] font-bold line-clamp-1 uppercase">{book.judul}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-[8px] font-bold text-slate-400 w-20 uppercase">No. Panggilan:</span>
                      <span className="text-[10px] font-bold">{book.nomborPanggilan}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-[8px] font-bold text-slate-400 w-20 uppercase">Tarikh Daftar:</span>
                      <span className="text-[10px] font-bold">{book.tarikhDaftar}</span>
                    </div>
                  </div>
                </div>
                <div className="flex justify-center mt-2 pt-2 border-t border-slate-100">
                  <Barcode 
                    value={book.barkode || book.nomborPerolehan} 
                    height={30} 
                    width={1.5} 
                    fontSize={10}
                    margin={0}
                  />
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-500 italic text-center">Saiz standard untuk slip dalam (8cm x 4cm)</p>
          </div>
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-6 py-2 text-sm font-bold text-slate-500 hover:bg-slate-100 rounded-xl transition-colors"
          >
            Tutup
          </button>
          <button 
            onClick={handlePrint}
            className="px-8 py-2 bg-slate-900 text-white text-sm font-bold rounded-xl hover:bg-slate-800 transition-colors shadow-lg flex items-center gap-2"
          >
            <Printer size={18} /> Cetak Label
          </button>
        </div>
      </motion.div>

      {/* Print-only styles */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * { visibility: hidden; }
          .fixed.inset-0 { position: absolute; left: 0; top: 0; width: 100%; height: auto; visibility: visible; background: white; }
          .fixed.inset-0 * { visibility: visible; }
          button { display: none !important; }
          .bg-slate-900\\/60 { background: white !important; }
          .shadow-2xl { shadow: none !important; }
          .rounded-3xl { border-radius: 0 !important; }
          .bg-slate-50 { background: white !important; }
          .border-dashed { border-style: none !important; }
        }
      `}} />
    </div>
  );
}
