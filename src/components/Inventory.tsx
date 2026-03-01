import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, Download, Upload, Barcode as BarcodeIcon, Printer, X, ChevronRight } from 'lucide-react';
import Barcode from 'react-barcode';
import { motion } from 'motion/react';
import { Book } from '../types';
import BookLabels from './BookLabels';

export default function Inventory({ isDarkMode }: { isDarkMode: boolean }) {
  const [books, setBooks] = useState<Book[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Partial<Book> | null>(null);
  const [selectedBookForLabel, setSelectedBookForLabel] = useState<Book | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1); // Reset to page 1 on new search
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const fetchBooks = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/books?page=${currentPage}&limit=20&search=${encodeURIComponent(debouncedSearch)}`);
      const data = await res.json();
      setBooks(data.data);
      setTotalPages(data.totalPages);
      setTotalItems(data.total);
    } catch (error) {
      console.error('Error fetching books:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [currentPage, debouncedSearch]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Auto-generate barcode if empty
    const bookToSave = { 
      ...editingBook, 
      status: editingBook?.status || 'ADA',
      barkode: editingBook?.barkode || editingBook?.nomborPerolehan || ''
    };

    const res = await fetch('/api/books', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bookToSave),
    });
    if (res.ok) {
      setIsModalOpen(false);
      setEditingBook(null);
      fetchBooks();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Cari koleksi (Judul, Pengarang, Barkod, ISBN)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:text-white"
          />
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            <Upload size={18} /> Import
          </button>
          <button 
            onClick={() => { setEditingBook({}); setIsModalOpen(true); }}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white rounded-xl text-sm font-bold hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
          >
            <Plus size={18} /> Tambah Bahan
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden backdrop-blur-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Maklumat Buku</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Barkode</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Pengarang</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Kategori</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                      <p className="text-sm text-slate-500">Memuatkan data...</p>
                    </div>
                  </td>
                </tr>
              ) : books.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <p className="text-slate-500">Tiada rekod dijumpai.</p>
                  </td>
                </tr>
              ) : books.map((book) => (
                <tr key={book.nomborPerolehan} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-14 bg-slate-100 dark:bg-slate-800 rounded-md overflow-hidden flex-shrink-0 border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                        {book.imejUrl ? (
                          <img src={book.imejUrl} alt={book.judul} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          <Barcode value={book.barkode || book.nomborPerolehan} height={20} width={0.8} displayValue={false} margin={0} />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">{book.judul}</p>
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{book.isbn}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs font-mono text-slate-500 dark:text-slate-400">{book.barkode}</td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{book.pengarang}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded text-[10px] font-bold uppercase">
                      {book.kategori}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      book.status === 'ADA' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${book.status === 'ADA' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                      {book.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => setSelectedBookForLabel(book)}
                        className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 rounded-lg transition-colors"
                        title="Jana Label"
                      >
                        <Printer size={16} />
                      </button>
                      <button className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                        <Edit2 size={16} />
                      </button>
                      <button className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <p className="text-xs text-slate-500">
            Menunjukkan <span className="font-bold">{(currentPage - 1) * 20 + 1}</span> hingga <span className="font-bold">{Math.min(currentPage * 20, totalItems)}</span> daripada <span className="font-bold">{totalItems}</span> rekod
          </p>
          <div className="flex items-center gap-2">
            <button 
              disabled={currentPage === 1 || isLoading}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg disabled:opacity-50 transition-colors"
            >
              <ChevronRight size={18} className="rotate-180" />
            </button>
            <div className="flex items-center gap-1">
              {[...Array(Math.min(5, totalPages))].map((_, i) => {
                let pageNum = currentPage;
                if (currentPage <= 3) pageNum = i + 1;
                else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                else pageNum = currentPage - 2 + i;

                if (pageNum <= 0 || pageNum > totalPages) return null;

                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-8 h-8 text-xs font-bold rounded-lg transition-all ${
                      currentPage === pageNum 
                      ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' 
                      : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>
            <button 
              disabled={currentPage === totalPages || isLoading}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg disabled:opacity-50 transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Book Labels Modal */}
      {selectedBookForLabel && (
        <BookLabels 
          book={selectedBookForLabel} 
          onClose={() => setSelectedBookForLabel(null)} 
        />
      )}

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-slate-900 w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800"
          >
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Tambah Koleksi Baharu</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-8 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input label="No. Perolehan" value={editingBook?.nomborPerolehan} onChange={v => setEditingBook({...editingBook, nomborPerolehan: v})} required isDarkMode={isDarkMode} />
                <Input label="Judul" value={editingBook?.judul} onChange={v => setEditingBook({...editingBook, judul: v})} required isDarkMode={isDarkMode} />
                <Input label="No. Panggilan" value={editingBook?.nomborPanggilan} onChange={v => setEditingBook({...editingBook, nomborPanggilan: v})} isDarkMode={isDarkMode} />
                <Input label="Pengarang" value={editingBook?.pengarang} onChange={v => setEditingBook({...editingBook, pengarang: v})} isDarkMode={isDarkMode} />
                <Input label="Penerbit" value={editingBook?.penerbit} onChange={v => setEditingBook({...editingBook, penerbit: v})} isDarkMode={isDarkMode} />
                <Input label="Tempat Terbitan" value={editingBook?.tempatTerbitan} onChange={v => setEditingBook({...editingBook, tempatTerbitan: v})} isDarkMode={isDarkMode} />
                <Input label="Tahun Terbitan" value={editingBook?.tahunTerbitan} onChange={v => setEditingBook({...editingBook, tahunTerbitan: v})} isDarkMode={isDarkMode} />
                <Input label="Harga (RM)" value={editingBook?.harga} onChange={v => setEditingBook({...editingBook, harga: v})} isDarkMode={isDarkMode} />
                <Input label="Sumber Perolehan" value={editingBook?.sumberPerolehan} onChange={v => setEditingBook({...editingBook, sumberPerolehan: v})} isDarkMode={isDarkMode} />
                <Input label="Tarikh Daftar" value={editingBook?.tarikhDaftar} onChange={v => setEditingBook({...editingBook, tarikhDaftar: v})} type="date" isDarkMode={isDarkMode} />
                <Input label="Halaman" value={editingBook?.halaman} onChange={v => setEditingBook({...editingBook, halaman: v})} isDarkMode={isDarkMode} />
                <Input label="ISBN" value={editingBook?.isbn} onChange={v => setEditingBook({...editingBook, isbn: v})} isDarkMode={isDarkMode} />
                <Input label="Lokasi Rak" value={editingBook?.lokasiRak} onChange={v => setEditingBook({...editingBook, lokasiRak: v})} isDarkMode={isDarkMode} />
                <Input label="Kategori" value={editingBook?.kategori} onChange={v => setEditingBook({...editingBook, kategori: v})} isDarkMode={isDarkMode} />
                <Input label="No. Kelas" value={editingBook?.noKelas} onChange={v => setEditingBook({...editingBook, noKelas: v})} isDarkMode={isDarkMode} />
                <Input label="Katalog" value={editingBook?.katalog} onChange={v => setEditingBook({...editingBook, katalog: v})} isDarkMode={isDarkMode} />
                <Input label="Status" value={editingBook?.status || 'ADA'} onChange={v => setEditingBook({...editingBook, status: v})} isDarkMode={isDarkMode} />
                <Input label="URL Imej (Image)" value={editingBook?.imejUrl} onChange={v => setEditingBook({...editingBook, imejUrl: v})} placeholder="https://..." isDarkMode={isDarkMode} />
                <Input label="Barkode (Auto-jana jika kosong)" value={editingBook?.barkode} onChange={v => setEditingBook({...editingBook, barkode: v})} isDarkMode={isDarkMode} />
              </div>
              <div className="mt-8 flex justify-end gap-3 sticky bottom-0 bg-white dark:bg-slate-900 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2 text-sm font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors">
                  Batal
                </button>
                <button type="submit" className="px-8 py-2 bg-emerald-500 text-white text-sm font-bold rounded-xl hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20">
                  Simpan Koleksi
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function Input({ label, value, onChange, required, type = 'text', placeholder, isDarkMode }: { label: string, value?: string, onChange: (v: string) => void, required?: boolean, type?: string, placeholder?: string, isDarkMode?: boolean }) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">{label}</label>
      <input
        type={type}
        required={required}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all dark:text-white"
      />
    </div>
  );
}

