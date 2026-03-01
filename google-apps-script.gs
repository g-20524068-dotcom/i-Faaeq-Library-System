/**
 * GOOGLE APPS SCRIPT BACKEND (Code.gs)
 * This file contains the server-side logic for the Google Sheets integration.
 */

const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID_HERE';

function doGet(e) {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('I-Faaeq Library System')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * DATABASE HELPERS
 */
function getSheetData(sheetName) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(sheetName);
  const data = sheet.getDataRange().getValues();
  const headers = data.shift();
  
  return data.map(row => {
    const obj = {};
    headers.forEach((header, i) => {
      obj[header] = row[i];
    });
    return obj;
  });
}

/**
 * OPAC MODULE
 * Search books in BUKU_INDUK
 */
function searchBooks(query) {
  const books = getSheetData('BUKU_INDUK');
  if (!query) return books;
  
  const q = query.toLowerCase();
  return books.filter(book => 
    (book['JUDUL'] && book['JUDUL'].toString().toLowerCase().includes(q)) ||
    (book['PENGARANG'] && book['PENGARANG'].toString().toLowerCase().includes(q)) ||
    (book['NOMBOR PANGGILAN'] && book['NOMBOR PANGGILAN'].toString().toLowerCase().includes(q))
  );
}

/**
 * DASHBOARD MODULE
 * Get summary statistics
 */
function getDashboardStats() {
  const books = getSheetData('BUKU_INDUK');
  const members = getSheetData('AHLI_PSS');
  const loans = getSheetData('PINJAMAN');
  const bbm = getSheetData('TEMPAHAN_BBM');
  const ruang = getSheetApp('TEMPAHAN_RUANG');
  
  return {
    totalBooks: books.length,
    totalMembers: members.length,
    activeLoans: loans.filter(l => l['STATUS_PINJAMAN'] === 'DIPINJAM').length,
    totalBookings: bbm.length + ruang.length
  };
}

/**
 * QR CODE GENERATION
 * Generates QR for a member and updates the sheet
 */
function generateMemberQR(noAhli) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName('AHLI_PSS');
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const qrColIndex = headers.indexOf('QR_CODE_URL');
  const idColIndex = headers.indexOf('No_Ahli');
  
  if (qrColIndex === -1 || idColIndex === -1) throw new Error('Columns missing');
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][idColIndex] == noAhli) {
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${noAhli}`;
      sheet.getRange(i + 1, qrColIndex + 1).setValue(qrUrl);
      return qrUrl;
    }
  }
  return null;
}

/**
 * ACTIVITY LOGGING
 */
function logActivity(user, activity) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName('LOG_AKTIVITI');
  const now = new Date();
  sheet.appendRow([
    Utilities.formatDate(now, "GMT+8", "dd/MM/yyyy"),
    Utilities.formatDate(now, "GMT+8", "HH:mm:ss"),
    user,
    activity
  ]);
}
