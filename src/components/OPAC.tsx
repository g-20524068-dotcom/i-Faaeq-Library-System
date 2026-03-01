import React, { useState, useEffect, useMemo } from 'react';
import { Search, Filter, Book as BookIcon, Info, ExternalLink, X, Library, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Book } from '../types';

const SHELVES = [
  { id: '000', label: '000 Karya Am', color: 'bg-red-500', textColor: 'text-white' },
  { id: '100', label: '100 Falsafah', color: 'bg-orange-500', textColor: 'text-white' },
  { id: '200', label: '200 Agama', color: 'bg-emerald-600', textColor: 'text-white' },
  { id: '300', label: '300 Sains Kemasyarakatan', color: 'bg-fuchsia-500', textColor: 'text-white' },
  { id: '400', label: '400 Bahasa', color: 'bg-cyan-500', textColor: 'text-white' },
  { id: '500', label: '500 Sains Tulen', color: 'bg-lime-400', textColor: 'text-slate-900' },
  { id: '600', label: '600 Teknologi', color: 'bg-sky-400', textColor: 'text-white' },
  { id: '700', label: '700 Kesenian', color: 'bg-purple-900', textColor: 'text-white' },
  { id: '800', label: '800 Kesusasteraan', color: 'bg-yellow-300', textColor: 'text-slate-900' },
  { id: '900', label: '900 Geografi dan Sejarah', color: 'bg-purple-300', textColor: 'text-slate-900' },
  { id: 'FBM', label: 'Fiksyen Bahasa Melayu', color: 'bg-slate-900', textColor: 'text-white' },
  { id: 'FBI', label: 'Fiksyen Bahasa Inggeris', color: 'bg-amber-600', textColor: 'text-white' },
  { id: 'KMK', label: 'Komik', color: 'bg-orange-200', textColor: 'text-slate-900' },
  { id: 'RUJ', label: 'Rujukan', color: 'bg-white', textColor: 'text-slate-900', border: 'border-slate-200' },
];

export default function OPAC({ isDarkMode }: { isDarkMode?: boolean }) {
  const [books, setBooks] = useState<Book[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [shelfFilter, setShelfFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [shelfStats, setShelfStats] = useState<Record<string, number>>({});
  const [totalBooks, setTotalBooks] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    fetch('/api/books/shelf-stats').then(res => res.json()).then(setShelfStats);
    fetch('/api/stats').then(res => res.json()).then(data => setTotalBooks(data.totalBooks));
  }, []);

  const fetchBooks = async () => {
    setIsLoading(true);
    try {
      // Note: The server-side search handles judul, pengarang, barkode, isbn, nomborPerolehan
      // For shelfFilter and category filter, we might need to update the server API if we want full server-side filtering.
      // For now, let's just use the search parameter for the main search box.
      const res = await fetch(`/api/books?page=${currentPage}&limit=20&search=${encodeURIComponent(debouncedSearch)}`);
      const data = await res.json();
      setBooks(data.data);
      setTotalPages(data.totalPages);
    } catch (error) {
      console.error('Error fetching books:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [currentPage, debouncedSearch]);

  // Client-side filtering for category and shelf (since they are not yet in the server API)
  // Ideally, these should be moved to server-side too if the dataset is huge.
  const filteredBooks = useMemo(() => {
    let result = [...books];
    
    if (filter !== 'all') {
      result = result.filter(book => book.kategori === filter);
    }
    
    if (shelfFilter !== 'all') {
      result = result.filter(book => {
        const callNum = book.nomborPanggilan?.toUpperCase() || '';
        const rack = book.lokasiRak?.toUpperCase() || '';
        if (shelfFilter === '000') return callNum.startsWith('000');
        if (shelfFilter === '100') return callNum.startsWith('100');
        if (shelfFilter === '200') return callNum.startsWith('200');
        if (shelfFilter === '300') return callNum.startsWith('300');
        if (shelfFilter === '400') return callNum.startsWith('400');
        if (shelfFilter === '500') return callNum.startsWith('500');
        if (shelfFilter === '600') return callNum.startsWith('600');
        if (shelfFilter === '700') return callNum.startsWith('700');
        if (shelfFilter === '800') return callNum.startsWith('800');
        if (shelfFilter === '900') return callNum.startsWith('900');
        if (shelfFilter === 'FBM') return rack.includes('MELAYU') || callNum.startsWith('F BM');
        if (shelfFilter === 'FBI') return rack.includes('INGGERIS') || callNum.startsWith('F BI');
        if (shelfFilter === 'KMK') return rack.includes('KOMIK') || callNum.startsWith('K');
        if (shelfFilter === 'RUJ') return rack.includes('RUJUKAN') || callNum.startsWith('R');
        return true;
      });
    }

    // Sorting (client-side for the current page)
    result.sort((a, b) => {
      if (sortBy === 'az') return (a.judul || '').localeCompare(b.judul || '');
      if (sortBy === 'za') return (b.judul || '').localeCompare(a.judul || '');
      if (sortBy === 'newest') return (b.nomborPerolehan || '').localeCompare(a.nomborPerolehan || '');
      return 0;
    });

    return result;
  }, [books, filter, shelfFilter, sortBy]);

  return (
    <div className="space-y-8 pb-12">
      {/* Shelf Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="col-span-2 md:col-span-4 lg:col-span-7 bg-white dark:bg-slate-900/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm backdrop-blur-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500 text-white rounded-lg">
              <Library size={20} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Jumlah Keseluruhan</p>
              <p className="text-xl font-black text-slate-900 dark:text-white">{totalBooks} Naskhah</p>
            </div>
          </div>
          <div className="hidden md:block text-right">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Koleksi Terkini</p>
            <p className="text-xs font-bold text-emerald-600">Dikemaskini hari ini</p>
          </div>
        </div>
        
        {SHELVES.map((shelf) => (
          <button 
            key={shelf.id}
            onClick={() => setShelfFilter(shelfFilter === shelf.id ? 'all' : shelf.id)}
            className={`${shelf.color} ${shelf.textColor} ${shelf.border || ''} p-3 rounded-xl shadow-sm flex flex-col justify-between min-h-[80px] transition-all hover:scale-105 ${shelfFilter === shelf.id ? 'ring-4 ring-emerald-400 ring-offset-2 dark:ring-offset-slate-900 scale-105' : 'opacity-80 hover:opacity-100'}`}
          >
            <p className="text-[9px] font-black uppercase leading-tight">{shelf.label}</p>
            <p className="text-lg font-black">{shelfStats[shelf.id] || 0}</p>
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900/80 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm backdrop-blur-sm">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input
              type="text"
              placeholder="Cari judul, pengarang, ISBN, atau nombor panggilan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all dark:text-white"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Filter size={18} className="text-slate-400" />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:text-white"
              >
                <option value="all">Semua Kategori</option>
                <option value="Fiksyen">Fiksyen</option>
                <option value="Bukan Fiksyen">Bukan Fiksyen</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:text-white"
              >
                <option value="newest">Terbaharu</option>
                <option value="az">Judul (A-Z)</option>
                <option value="za">Judul (Z-A)</option>
              </select>
            </div>
            {shelfFilter !== 'all' && (
              <button 
                onClick={() => setShelfFilter('all')}
                className="px-4 py-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-sm font-bold rounded-xl flex items-center gap-2"
              >
                Rak: {SHELVES.find(s => s.id === shelfFilter)?.label} <X size={14} />
              </button>
            )}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-slate-500 font-bold">Mencari buku...</p>
        </div>
      ) : filteredBooks.length === 0 ? (
        <div className="bg-white dark:bg-slate-900/80 p-12 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
          <p className="text-slate-500">Tiada buku dijumpai untuk carian ini.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredBooks.map((book) => (
              <motion.div
                layout
                key={book.nomborPerolehan}
                className="bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col group backdrop-blur-sm"
              >
                <div className="aspect-[3/4] bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                  {book.imejUrl ? (
                    <img 
                      src={book.imejUrl} 
                      alt={book.judul} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300 dark:text-slate-700">
                      <BookIcon size={64} />
                    </div>
                  )}
                  <div className="absolute top-4 right-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      book.status === 'ADA' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {book.status}
                    </span>
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-1">{book.kategori}</p>
                  <h4 className="font-bold text-slate-900 dark:text-white line-clamp-2 leading-tight mb-2 group-hover:text-emerald-600 transition-colors">
                    {book.judul}
                  </h4>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Oleh: {book.pengarang}</p>
                  
                  <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div className="text-[10px] font-mono text-slate-400">
                      {book.nomborPanggilan}
                    </div>
                    <button 
                      onClick={() => setSelectedBook(book)}
                      className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-colors"
                    >
                      <Info size={20} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-center gap-2 mt-12">
            <button 
              disabled={currentPage === 1 || isLoading}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              className="p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl disabled:opacity-50"
            >
              <ChevronRight size={20} className="rotate-180" />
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
                    className={`w-10 h-10 font-bold rounded-xl transition-all ${
                      currentPage === pageNum 
                      ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' 
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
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
              className="p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl disabled:opacity-50"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </>
      )}

      {/* Book Detail Modal */}
      <AnimatePresence>
        {selectedBook && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedBook(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden relative z-10 border border-slate-200 dark:border-slate-800"
            >
              <div className="flex flex-col md:flex-row">
                <div className="md:w-1/3 bg-slate-100 dark:bg-slate-800 aspect-[3/4] md:aspect-auto">
                  {selectedBook.imejUrl ? (
                    <img src={selectedBook.imejUrl} alt={selectedBook.judul} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300 dark:text-slate-700">
                      <BookIcon size={64} />
                    </div>
                  )}
                </div>
                <div className="p-8 md:w-2/3">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">{selectedBook.kategori}</span>
                      <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{selectedBook.judul}</h2>
                    </div>
                    <button onClick={() => setSelectedBook(null)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400">
                      <X size={20} />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-y-4 gap-x-8 mt-6">
                    <DetailItem label="Pengarang" value={selectedBook.pengarang} />
                    <DetailItem label="Penerbit" value={selectedBook.penerbit} />
                    <DetailItem label="Tahun" value={selectedBook.tahunTerbitan} />
                    <DetailItem label="ISBN" value={selectedBook.isbn} />
                    <DetailItem label="No. Panggilan" value={selectedBook.nomborPanggilan} />
                    <DetailItem label="Lokasi Rak" value={selectedBook.lokasiRak} />
                  </div>

                  <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${selectedBook.status === 'ADA' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                      <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{selectedBook.status}</span>
                    </div>
                    <div className="text-xs text-slate-400 font-mono">
                      ID: {selectedBook.nomborPerolehan}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DetailItem({ label, value }: { label: string, value: string }) {
  return (
    <div>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</p>
      <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-0.5">{value || '-'}</p>
    </div>
  );
}
