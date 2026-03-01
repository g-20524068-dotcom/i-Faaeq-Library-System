import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const db = new Database("library.db");

// Initialize tables based on the mapping
function initDb() {
  // BUKU_INDUK
  db.exec(`
    CREATE TABLE IF NOT EXISTS BUKU_INDUK (
      nomborPerolehan TEXT PRIMARY KEY,
      judul TEXT,
      nomborPanggilan TEXT,
      pengarang TEXT,
      penerbit TEXT,
      tempatTerbitan TEXT,
      tahunTerbitan TEXT,
      harga TEXT,
      sumberPerolehan TEXT,
      tarikhDaftar TEXT,
      halaman TEXT,
      isbn TEXT,
      lokasiRak TEXT,
      kategori TEXT,
      warna TEXT,
      noKelas TEXT,
      katalog TEXT,
      status TEXT DEFAULT 'ADA',
      barkode TEXT,
      image TEXT,
      imejUrl TEXT
    )
  `);

  // Add indexes for performance
  db.exec(`CREATE INDEX IF NOT EXISTS idx_buku_judul ON BUKU_INDUK(judul)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_buku_pengarang ON BUKU_INDUK(pengarang)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_buku_barkode ON BUKU_INDUK(barkode)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_buku_isbn ON BUKU_INDUK(isbn)`);

  // AHLI_PSS
  db.exec(`
    CREATE TABLE IF NOT EXISTS AHLI_PSS (
      idAhli TEXT PRIMARY KEY,
      nama TEXT,
      peranan TEXT,
      kelasJawatan TEXT,
      email TEXT,
      statusAhli TEXT DEFAULT 'AKTIF',
      tarikhDaftar TEXT,
      barkodAhli TEXT,
      qrCodeUrl TEXT
    )
  `);

  // PENGGUNAAN_PSS
  db.exec(`
    CREATE TABLE IF NOT EXISTS PENGGUNAAN_PSS (
      ID_REKOD INTEGER PRIMARY KEY AUTOINCREMENT,
      TARIKH TEXT,
      MASA TEXT,
      ID_AHLI TEXT,
      NAMA TEXT,
      KELAS TEXT,
      AKTIVITI TEXT,
      PERANTI_PENDAFTAR TEXT,
      CATATAN TEXT
    )
  `);

  // PINJAMAN
  db.exec(`
    CREATE TABLE IF NOT EXISTS PINJAMAN (
      ID_PINJAMAN INTEGER PRIMARY KEY AUTOINCREMENT,
      TARIKH_PINJAM TEXT,
      ID_AHLI TEXT,
      NAMA_AHLI TEXT,
      BARKODE_AHLI TEXT,
      BARKODE_BUKU TEXT,
      JUDUL TEXT,
      TARIKH_DUE TEXT,
      TARIKH_PULANG TEXT,
      STATUS_PINJAMAN TEXT,
      PETUGAS TEXT,
      DENDA REAL DEFAULT 0
    )
  `);

  // Add DENDA column if it doesn't exist (for existing databases)
  try {
    db.exec("ALTER TABLE PINJAMAN ADD COLUMN DENDA REAL DEFAULT 0");
  } catch (e) {
    // Column already exists
  }

  // TEMPAHAN_BBM
  db.exec(`
    CREATE TABLE IF NOT EXISTS TEMPAHAN_BBM (
      ID_TEMPAHAN INTEGER PRIMARY KEY AUTOINCREMENT,
      EMAIL_GURU TEXT,
      NAMA_GURU TEXT,
      TARIKH_GUNA TEXT,
      MASA_MULA TEXT,
      MASA_TAMAT TEXT,
      JENIS_BAHAN TEXT,
      SENARAI_BAHAN TEXT,
      JUMLAH_BAHAN INTEGER DEFAULT 1,
      STATUS_TEMPAHAN TEXT DEFAULT 'PENDING'
    )
  `);

  // Add JUMLAH_BAHAN column if it doesn't exist (for existing databases)
  try {
    db.exec("ALTER TABLE TEMPAHAN_BBM ADD COLUMN JUMLAH_BAHAN INTEGER DEFAULT 1");
  } catch (e) {
    // Column already exists
  }

  // TEMPAHAN_RUANG
  db.exec(`
    CREATE TABLE IF NOT EXISTS TEMPAHAN_RUANG (
      ID_TEMPAHAN INTEGER PRIMARY KEY AUTOINCREMENT,
      EMAIL_GURU TEXT,
      NAMA_GURU TEXT,
      RUANG TEXT,
      TARIKH_GUNA TEXT,
      MASA_MULA TEXT,
      MASA_TAMAT TEXT,
      KELAS TEXT,
      AKTIVITI TEXT,
      STATUS TEXT DEFAULT 'PENDING'
    )
  `);

  // PENGGUNA_SISTEM
  db.exec(`
    CREATE TABLE IF NOT EXISTS PENGGUNA_SISTEM (
      USERNAME TEXT PRIMARY KEY,
      PASSWORD_HASH TEXT,
      PERANAN TEXT,
      NAMA_PENUH TEXT,
      STATUS TEXT DEFAULT 'AKTIF'
    )
  `);

  // LOG_AKTIVITI
  db.exec(`
    CREATE TABLE IF NOT EXISTS LOG_AKTIVITI (
      ID INTEGER PRIMARY KEY AUTOINCREMENT,
      TARIKH TEXT,
      MASA TEXT,
      PENGGUNA TEXT,
      AKTIVITI TEXT
    )
  `);

  // Seed default users if empty
  const userCount = db.prepare("SELECT COUNT(*) as count FROM PENGGUNA_SISTEM").get() as { count: number };
  if (userCount.count === 0) {
    db.prepare("INSERT INTO PENGGUNA_SISTEM (USERNAME, PASSWORD_HASH, PERANAN, NAMA_PENUH) VALUES (?, ?, ?, ?)").run(
      "GPM_SKLT", "GPMsklt2025", "ADMIN", "Guru Perpustakaan Media"
    );
    db.prepare("INSERT INTO PENGGUNA_SISTEM (USERNAME, PASSWORD_HASH, PERANAN, NAMA_PENUH) VALUES (?, ?, ?, ?)").run(
      "PPS_SKLT", "PSSsklt2026", "PENGAWAS", "Pengawas PSS"
    );
  }

  // Seed some initial books if empty
  const bookCount = db.prepare("SELECT COUNT(*) as count FROM BUKU_INDUK").get() as { count: number };
  if (bookCount.count === 0) {
    const initialBooks = [
      ["M00001", "ENSIKLOPEDIA SISTEM TUBUH MANUSIA", "573", "NUR SYAFIQA YUSOFF", "EDUKID", "SELANGOR", "2025", "-", "SUMBANGAN", "16/01/2026", "32", "9789673645664", "500", "Bukan Fiksyen", "HIJAU CAIR", "573", "SYA", "ADA", "M00001"],
      ["M00002", "WUDUK MESTI SEMPURNA", "297.5", "QUE LYANA SHUHAIMI", "KOMIKAW", "NEGERI SEMBILAN", "2024", "9", "SUMBANGAN", "16/01/2026", "16", "9789672865629", "KOMIK", "Fiksyen", "PEACH", "KOM", "QUE", "ADA", "M00002"]
    ];
    const insert = db.prepare(`
      INSERT INTO BUKU_INDUK (nomborPerolehan, judul, nomborPanggilan, pengarang, penerbit, tempatTerbitan, tahunTerbitan, harga, sumberPerolehan, tarikhDaftar, halaman, isbn, lokasiRak, kategori, warna, noKelas, katalog, status, barkode)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    initialBooks.forEach(book => insert.run(...book));
  }
}

initDb();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API ROUTES ---

  // Auth
  app.post("/api/register", (req, res) => {
    const { username, password, nama_penuh } = req.body;
    
    if (!username || !password || !nama_penuh) {
      return res.status(400).json({ success: false, message: "Sila lengkapkan semua maklumat." });
    }

    // Check if user already exists
    const existing = db.prepare("SELECT * FROM PENGGUNA_SISTEM WHERE USERNAME = ?").get(username);
    if (existing) {
      return res.status(400).json({ success: false, message: "ID Pengguna / Email sudah berdaftar." });
    }

    try {
      db.prepare("INSERT INTO PENGGUNA_SISTEM (USERNAME, PASSWORD_HASH, PERANAN, NAMA_PENUH) VALUES (?, ?, ?, ?)").run(
        username, password, "GURU", nama_penuh
      );
      res.json({ success: true, message: "Pendaftaran berjaya! Sila log masuk." });
    } catch (e: any) {
      res.status(500).json({ success: false, message: "Ralat pendaftaran: " + e.message });
    }
  });

  app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    
    // Check database
    const user = db.prepare("SELECT * FROM PENGGUNA_SISTEM WHERE USERNAME = ? AND PASSWORD_HASH = ?").get(username, password) as any;
    
    if (user) {
      return res.json({ success: true, user: { username: user.USERNAME, peranan: user.PERANAN, nama_penuh: user.NAMA_PENUH } });
    }

    res.status(401).json({ success: false, message: "Log masuk gagal. Sila semak ID Pengguna dan Kata Laluan atau daftar akaun baharu." });
  });

  // OPAC / Books
  app.get("/api/books", (req, res) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const search = (req.query.search as string) || "";
    const offset = (page - 1) * limit;

    let books;
    let total;

    if (search) {
      const searchPattern = `%${search}%`;
      books = db.prepare(`
        SELECT * FROM BUKU_INDUK 
        WHERE judul LIKE ? OR pengarang LIKE ? OR barkode LIKE ? OR isbn LIKE ? OR nomborPerolehan LIKE ?
        ORDER BY nomborPerolehan DESC
        LIMIT ? OFFSET ?
      `).all(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, limit, offset);

      total = db.prepare(`
        SELECT COUNT(*) as count FROM BUKU_INDUK 
        WHERE judul LIKE ? OR pengarang LIKE ? OR barkode LIKE ? OR isbn LIKE ? OR nomborPerolehan LIKE ?
      `).get(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern) as any;
    } else {
      books = db.prepare("SELECT * FROM BUKU_INDUK ORDER BY nomborPerolehan DESC LIMIT ? OFFSET ?").all(limit, offset);
      total = db.prepare("SELECT COUNT(*) as count FROM BUKU_INDUK").get() as any;
    }

    res.json({
      data: books,
      total: total.count,
      page,
      limit,
      totalPages: Math.ceil(total.count / limit)
    });
  });

  app.get("/api/stats", (req, res) => {
    const totalBooks = db.prepare("SELECT COUNT(*) as count FROM BUKU_INDUK").get() as any;
    const totalMembers = db.prepare("SELECT COUNT(*) as count FROM AHLI_PSS").get() as any;
    const activeLoans = db.prepare("SELECT COUNT(*) as count FROM PINJAMAN WHERE STATUS_PINJAMAN = 'DIPINJAM'").get() as any;
    
    // Today's activity
    const today = new Date().toLocaleDateString('en-GB');
    const todayUsage = db.prepare("SELECT COUNT(*) as count FROM PENGGUNAAN_PSS WHERE TARIKH = ?").get(today) as any;
    const todayBbm = db.prepare("SELECT COUNT(*) as count FROM TEMPAHAN_BBM WHERE TARIKH_GUNA = ?").get(today) as any;
    const todayRuang = db.prepare("SELECT COUNT(*) as count FROM TEMPAHAN_RUANG WHERE TARIKH_GUNA = ?").get(today) as any;

    res.json({
      totalBooks: totalBooks.count,
      totalMembers: totalMembers.count,
      activeLoans: activeLoans.count,
      todayActivity: todayUsage.count + todayBbm.count + todayRuang.count
    });
  });

  app.get("/api/books/shelf-stats", (req, res) => {
    const shelves = [
      { id: '000', pattern: '000%' },
      { id: '100', pattern: '100%' },
      { id: '200', pattern: '200%' },
      { id: '300', pattern: '300%' },
      { id: '400', pattern: '400%' },
      { id: '500', pattern: '500%' },
      { id: '600', pattern: '600%' },
      { id: '700', pattern: '700%' },
      { id: '800', pattern: '800%' },
      { id: '900', pattern: '900%' },
    ];

    const stats: Record<string, number> = {};
    
    // Dewey stats
    shelves.forEach(s => {
      const result = db.prepare("SELECT COUNT(*) as count FROM BUKU_INDUK WHERE nomborPanggilan LIKE ?").get(s.pattern) as any;
      stats[s.id] = result.count;
    });

    // Special categories
    stats['FBM'] = (db.prepare("SELECT COUNT(*) as count FROM BUKU_INDUK WHERE lokasiRak LIKE '%MELAYU%' OR nomborPanggilan LIKE 'F BM%'").get() as any).count;
    stats['FBI'] = (db.prepare("SELECT COUNT(*) as count FROM BUKU_INDUK WHERE lokasiRak LIKE '%INGGERIS%' OR nomborPanggilan LIKE 'F BI%'").get() as any).count;
    stats['KMK'] = (db.prepare("SELECT COUNT(*) as count FROM BUKU_INDUK WHERE lokasiRak LIKE '%KOMIK%' OR nomborPanggilan LIKE 'K%'").get() as any).count;
    stats['RUJ'] = (db.prepare("SELECT COUNT(*) as count FROM BUKU_INDUK WHERE lokasiRak LIKE '%RUJUKAN%' OR nomborPanggilan LIKE 'R%'").get() as any).count;

    res.json(stats);
  });

  app.get("/api/books/lookup/:id", (req, res) => {
    const { id } = req.params;
    const book = db.prepare("SELECT * FROM BUKU_INDUK WHERE barkode = ? OR nomborPerolehan = ?").get(id, id);
    if (book) res.json(book);
    else res.status(404).json({ success: false, message: "Buku tidak dijumpai" });
  });

  app.post("/api/books", (req, res) => {
    const book = req.body;
    const stmt = db.prepare(`
      INSERT INTO BUKU_INDUK (nomborPerolehan, judul, nomborPanggilan, pengarang, penerbit, tempatTerbitan, tahunTerbitan, harga, sumberPerolehan, tarikhDaftar, halaman, isbn, lokasiRak, kategori, warna, noKelas, katalog, status, barkode, imejUrl)
      VALUES (@nomborPerolehan, @judul, @nomborPanggilan, @pengarang, @penerbit, @tempatTerbitan, @tahunTerbitan, @harga, @sumberPerolehan, @tarikhDaftar, @halaman, @isbn, @lokasiRak, @kategori, @warna, @noKelas, @katalog, @status, @barkode, @imejUrl)
    `);
    try {
      stmt.run(book);
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ success: false, message: e.message });
    }
  });

  // Membership
  app.get("/api/members", (req, res) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const search = (req.query.search as string) || "";
    const offset = (page - 1) * limit;

    let members;
    let total;

    if (search) {
      const searchPattern = `%${search}%`;
      members = db.prepare(`
        SELECT * FROM AHLI_PSS 
        WHERE nama LIKE ? OR idAhli LIKE ? OR email LIKE ?
        ORDER BY idAhli DESC
        LIMIT ? OFFSET ?
      `).all(searchPattern, searchPattern, searchPattern, limit, offset);

      total = db.prepare(`
        SELECT COUNT(*) as count FROM AHLI_PSS 
        WHERE nama LIKE ? OR idAhli LIKE ? OR email LIKE ?
      `).get(searchPattern, searchPattern, searchPattern) as any;
    } else {
      members = db.prepare("SELECT * FROM AHLI_PSS ORDER BY idAhli DESC LIMIT ? OFFSET ?").all(limit, offset);
      total = db.prepare("SELECT COUNT(*) as count FROM AHLI_PSS").get() as any;
    }

    res.json({
      data: members,
      total: total.count,
      page,
      limit,
      totalPages: Math.ceil(total.count / limit)
    });
  });

  app.get("/api/members/lookup/:id", (req, res) => {
    const { id } = req.params;
    const member = db.prepare("SELECT * FROM AHLI_PSS WHERE idAhli = ? OR barkodAhli = ?").get(id, id);
    if (member) res.json(member);
    else res.status(404).json({ success: false, message: "Ahli tidak dijumpai" });
  });

  app.post("/api/members", (req, res) => {
    const member = req.body;
    const stmt = db.prepare(`
      INSERT INTO AHLI_PSS (idAhli, nama, peranan, kelasJawatan, email, statusAhli, tarikhDaftar, barkodAhli, qrCodeUrl)
      VALUES (@idAhli, @nama, @peranan, @kelasJawatan, @email, @statusAhli, @tarikhDaftar, @barkodAhli, @qrCodeUrl)
    `);
    try {
      stmt.run(member);
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ success: false, message: e.message });
    }
  });

  // Usage Log
  app.post("/api/usage", (req, res) => {
    const log = req.body;
    const stmt = db.prepare(`
      INSERT INTO PENGGUNAAN_PSS (TARIKH, MASA, ID_AHLI, NAMA, KELAS, AKTIVITI, PERANTI_PENDAFTAR, CATATAN)
      VALUES (@tarikh, @masa, @idAhli, @nama, @kelas, @aktiviti, @peranti, @catatan)
    `);
    stmt.run(log);
    res.json({ success: true });
  });

  // Circulation
  app.post("/api/borrow", (req, res) => {
    const { idAhli, barkodeBuku, petugas } = req.body;
    const book = db.prepare("SELECT * FROM BUKU_INDUK WHERE barkode = ?").get(barkodeBuku) as any;
    const member = db.prepare("SELECT * FROM AHLI_PSS WHERE idAhli = ?").get(idAhli) as any;

    if (!book || book.status !== 'ADA') return res.status(400).json({ success: false, message: "Buku tidak tersedia" });
    if (!member) return res.status(400).json({ success: false, message: "Ahli tidak dijumpai" });

    // Role-based limits
    const activeLoans = db.prepare("SELECT COUNT(*) as count FROM PINJAMAN WHERE ID_AHLI = ? AND STATUS_PINJAMAN = 'DIPINJAM'").get(idAhli) as any;
    
    let limit = 2;
    let durationDays = 7;
    const role = member.peranan.toUpperCase();

    if (role === 'GURU') {
      limit = 4;
      durationDays = 14;
    } else if (role === 'PENGAWAS' || role === 'PENGAWAS PSS') {
      limit = 3;
      durationDays = 14;
    } else {
      // Default for Murid
      limit = 2;
      durationDays = 7;
    }

    if (activeLoans.count >= limit) {
      return res.status(400).json({ 
        success: false, 
        message: `Had pinjaman untuk ${member.peranan} adalah ${limit} buah buku sahaja.` 
      });
    }

    const now = new Date();
    const tarikhPinjam = now.toLocaleDateString('en-GB');
    const dueDate = new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000);
    const tarikhDue = dueDate.toLocaleDateString('en-GB');

    db.transaction(() => {
      db.prepare("INSERT INTO PINJAMAN (TARIKH_PINJAM, ID_AHLI, NAMA_AHLI, BARKODE_AHLI, BARKODE_BUKU, JUDUL, TARIKH_DUE, STATUS_PINJAMAN, PETUGAS) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)").run(
        tarikhPinjam, member.idAhli, member.nama, member.barkodAhli, book.barkode, book.judul, tarikhDue, 'DIPINJAM', petugas
      );
      db.prepare("UPDATE BUKU_INDUK SET status = 'DIPINJAM' WHERE barkode = ?").run(barkodeBuku);
    })();

    res.json({ success: true });
  });

  app.post("/api/return", (req, res) => {
    const { barkodeBuku } = req.body;
    const pinjaman = db.prepare("SELECT * FROM PINJAMAN WHERE BARKODE_BUKU = ? AND STATUS_PINJAMAN = 'DIPINJAM'").get(barkodeBuku) as any;

    if (!pinjaman) return res.status(400).json({ success: false, message: "Rekod pinjaman tidak dijumpai" });

    const now = new Date();
    const tarikhPulang = now.toLocaleDateString('en-GB');
    
    // Calculate fine
    let denda = 0;
    const [d, m, y] = pinjaman.TARIKH_DUE.split('/').map(Number);
    const dueDate = new Date(y, m - 1, d);
    
    // Set hours to 0 to compare dates only
    now.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);

    if (now > dueDate) {
      const diffTime = Math.abs(now.getTime() - dueDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      denda = diffDays * 0.50;
    }

    db.transaction(() => {
      db.prepare("UPDATE PINJAMAN SET TARIKH_PULANG = ?, STATUS_PINJAMAN = 'PULANG', DENDA = ? WHERE ID_PINJAMAN = ?").run(
        tarikhPulang, denda, pinjaman.ID_PINJAMAN
      );
      db.prepare("UPDATE BUKU_INDUK SET status = 'ADA' WHERE barkode = ?").run(barkodeBuku);
    })();

    res.json({ success: true, denda });
  });

  // Bookings
  app.get("/api/bookings/bbm", (req, res) => {
    res.json(db.prepare("SELECT * FROM TEMPAHAN_BBM").all());
  });

  app.post("/api/bookings/bbm", (req, res) => {
    const booking = req.body;
    db.prepare(`
      INSERT INTO TEMPAHAN_BBM (EMAIL_GURU, NAMA_GURU, TARIKH_GUNA, MASA_MULA, MASA_TAMAT, JENIS_BAHAN, SENARAI_BAHAN, JUMLAH_BAHAN)
      VALUES (@email, @nama, @tarikh, @mula, @tamat, @jenis, @senarai, @jumlah)
    `).run(booking);
    res.json({ success: true });
  });

  app.delete("/api/bookings/bbm/:id", (req, res) => {
    const { id } = req.params;
    db.prepare("DELETE FROM TEMPAHAN_BBM WHERE ID_TEMPAHAN = ?").run(id);
    res.json({ success: true });
  });

  app.get("/api/bookings/ruang", (req, res) => {
    res.json(db.prepare("SELECT * FROM TEMPAHAN_RUANG").all());
  });

  app.post("/api/bookings/ruang", (req, res) => {
    const booking = req.body;
    // Conflict check: new_start < existing_end AND new_end > existing_start
    const conflict = db.prepare("SELECT * FROM TEMPAHAN_RUANG WHERE RUANG = ? AND TARIKH_GUNA = ? AND MASA_MULA < ? AND MASA_TAMAT > ?").get(
      booking.ruang, booking.tarikh, booking.tamat, booking.mula
    );
    if (conflict) return res.status(400).json({ success: false, message: "Ruang sudah ditempah pada waktu tersebut" });

    db.prepare(`
      INSERT INTO TEMPAHAN_RUANG (EMAIL_GURU, NAMA_GURU, RUANG, TARIKH_GUNA, MASA_MULA, MASA_TAMAT, KELAS, AKTIVITI)
      VALUES (@email, @nama, @ruang, @tarikh, @mula, @tamat, @kelas, @aktiviti)
    `).run(booking);
    res.json({ success: true });
  });

  app.delete("/api/bookings/ruang/:id", (req, res) => {
    const { id } = req.params;
    db.prepare("DELETE FROM TEMPAHAN_RUANG WHERE ID_TEMPAHAN = ?").run(id);
    res.json({ success: true });
  });

  // User Management / Backup
  app.get("/api/users", (req, res) => {
    const users = db.prepare("SELECT USERNAME, PERANAN, NAMA_PENUH, STATUS FROM PENGGUNA_SISTEM").all();
    res.json(users);
  });

  app.get("/api/users/export", (req, res) => {
    const users = db.prepare("SELECT * FROM PENGGUNA_SISTEM WHERE PERANAN = 'GURU'").all();
    res.json(users);
  });

  app.get("/api/admin/backup", (req, res) => {
    const data = {
      books: db.prepare("SELECT * FROM BUKU_INDUK").all(),
      members: db.prepare("SELECT * FROM AHLI_PSS").all(),
      loans: db.prepare("SELECT * FROM PINJAMAN").all(),
      usage: db.prepare("SELECT * FROM PENGGUNA_SISTEM").all(),
      bbm: db.prepare("SELECT * FROM TEMPAHAN_BBM").all(),
      ruang: db.prepare("SELECT * FROM TEMPAHAN_RUANG").all(),
      logs: db.prepare("SELECT * FROM LOG_AKTIVITI").all(),
      usage_pss: db.prepare("SELECT * FROM PENGGUNAAN_PSS").all()
    };
    res.json(data);
  });

  // Reports
  app.get("/api/reports/daily", (req, res) => {
    const date = req.query.date || new Date().toLocaleDateString('en-GB');
    const usage = db.prepare("SELECT * FROM PENGGUNAAN_PSS WHERE TARIKH = ?").all(date);
    const loans = db.prepare("SELECT * FROM PINJAMAN WHERE TARIKH_PINJAM = ?").all(date);
    res.json({ usage, loans });
  });

  app.get("/api/reports/room-usage", (req, res) => {
    const { year, month } = req.query;
    const currentYear = year || new Date().getFullYear().toString();
    
    // Monthly frequency in year
    const monthlyData = db.prepare(`
      SELECT 
        strftime('%m', substr(TARIKH_GUNA, 7, 4) || '-' || substr(TARIKH_GUNA, 4, 2) || '-' || substr(TARIKH_GUNA, 1, 2)) as month,
        COUNT(*) as count
      FROM TEMPAHAN_RUANG
      WHERE substr(TARIKH_GUNA, 7, 4) = ?
      GROUP BY month
    `).all(currentYear);

    // Daily frequency in month
    let dailyData = [];
    if (month) {
      const targetMonth = month.toString().padStart(2, '0');
      dailyData = db.prepare(`
        SELECT 
          substr(TARIKH_GUNA, 1, 2) as day,
          COUNT(*) as count
        FROM TEMPAHAN_RUANG
        WHERE substr(TARIKH_GUNA, 7, 4) = ? AND substr(TARIKH_GUNA, 4, 2) = ?
        GROUP BY day
      `).all(currentYear, targetMonth);
    }

    // Active Teachers (Top Bookers)
    const activeTeachers = db.prepare(`
      SELECT NAMA_GURU as name, COUNT(*) as count
      FROM TEMPAHAN_RUANG
      WHERE substr(TARIKH_GUNA, 7, 4) = ?
      GROUP BY NAMA_GURU
      ORDER BY count DESC
      LIMIT 10
    `).all(currentYear);

    // Frequency Comparison: Murid (Usage Log) vs Guru (Room Bookings)
    const frequencyComparison = {
      murid: db.prepare("SELECT COUNT(*) as count FROM PENGGUNAAN_PSS WHERE substr(TARIKH, 7, 4) = ?").get(currentYear) as any,
      guru: db.prepare("SELECT COUNT(*) as count FROM TEMPAHAN_RUANG WHERE substr(TARIKH_GUNA, 7, 4) = ?").get(currentYear) as any
    };

    res.json({ 
      monthly: monthlyData, 
      daily: dailyData, 
      activeTeachers,
      comparison: {
        murid: frequencyComparison.murid.count,
        guru: frequencyComparison.guru.count
      }
    });
  });

  // Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
