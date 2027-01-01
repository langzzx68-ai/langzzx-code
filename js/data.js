/* ============================================================
   DATA SNIPPET BAWAAN (permanen — terlihat semua orang)
   ------------------------------------------------------------
   Cara menambah snippet permanen:
   1. Login owner -> Publish (di perangkat kamu), lalu di
      halaman Kelola klik "Kode utk data.js" pada snippet kamu.
   2. Tempel kode itu ke dalam array SEED_SNIPPETS di file ini,
      tepat sebelum tanda ] penutup.
   3. Deploy / commit ulang, semua pengunjung bisa melihatnya.
   Field: id, title (nama file), filename, desc, lang, langLabel,
          category, tags[], code, date
   ============================================================ */
window.SEED_SNIPPETS = [
  {
    id: "langzzxcode-js",
    title: "LangzzxCode.js",
    filename: "LangzzxCode.js",
    desc: "Snippet pembuka LangzzxCode: modul perkenalan buku catatan ini — profil owner, konfigurasi situs, dan helper kecil untuk menyapa pengunjung.",
    lang: "js", langLabel: "JavaScript", category: "Fungsi",
    tags: ["langzzxcode", "pembuka", "esm", "profil"],
    date: "2027-01-01",
    code: `/**
 * LangzzxCode.js
 * Snippet pertama di buku catatan LangzzxCode.
 * Scraper, plugin bot, dan fungsi pilihan —
 * ditulis owner, dibaca siapa saja.
 */

export const owner = {
  username: 'langzzx-code',
  role: 'Owner',
  terverifikasi: true
};

export const config = {
  bahasaUtama: 'JavaScript',
  stack: ['Node.js', 'ESM', 'Python'],
  gratisDisalin: true
};

export function sapa(nama = 'Pengunjung') {
  return 'Halo, ' + nama + '! Selamat membaca kode.';
}

export function hitungBaris(kode) {
  return String(kode).split('\\n').length;
}

console.log(sapa());
console.log('Ditulis oleh:', owner.username);`
  },
  {
    id: "fetch-retry-js",
    title: "fetch-json.js",
    filename: "fetch-json.js",
    desc: "Helper fetch JSON dengan retry otomatis, timeout, dan header User-Agent. Aman dipakai untuk mengambil data dari API publik.",
    lang: "js", langLabel: "JavaScript", category: "Fungsi",
    tags: ["fetch", "http", "api", "retry", "helper"],
    date: "2026-12-22",
    code: `export async function fetchJson(url, options = {}) {
  const { retries = 3, timeout = 10000 } = options;
  let lastError;

  for (let attempt = 1; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);

    try {
      const res = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          'User-Agent': 'LangzzxCode/1.0',
          ...(options.headers || {})
        }
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      await new Promise(r => setTimeout(r, attempt * 800));
    }
  }
  throw lastError;
}`
  },
  {
    id: "menu-plugin-js",
    title: "menu-plugin.js",
    filename: "menu-plugin.js",
    desc: "Contoh plugin menu bot WhatsApp gaya handler. Mudah dikembangkan: tinggal tambah perintah baru di objek commands.",
    lang: "js", langLabel: "JavaScript", category: "Plugin Bot",
    tags: ["whatsapp", "bot", "plugin", "menu", "handler"],
    date: "2026-12-25",
    code: `const commands = {
  menu: 'Menampilkan daftar perintah',
  ping: 'Tes kecepatan bot',
  sticker: 'Ubah gambar menjadi stiker'
};

export async function handler(m, ctx) {
  const text = (m.body || '').trim().toLowerCase();
  if (!text.startsWith('!')) return;

  const cmd = text.slice(1).split(' ')[0];
  if (!(cmd in commands)) return;

  if (cmd === 'ping') {
    return ctx.reply('Pong! Bot aktif dalam ' + ctx.uptime() + 's');
  }

  if (cmd === 'menu') {
    const list = Object.entries(commands)
      .map(([name, desc]) => '!*' + name + '* — ' + desc)
      .join('\\n');
    return ctx.reply('*MENU BOT*\\n\\n' + list);
  }
}`
  },
  {
    id: "auto-reply-js",
    title: "auto-reply.js",
    filename: "auto-reply.js",
    desc: "Plugin auto-reply yang membalas kata kunci tertentu. Cocok untuk FAQ grup dan sambutan member baru.",
    lang: "js", langLabel: "JavaScript", category: "Plugin Bot",
    tags: ["whatsapp", "bot", "auto-reply", "faq"],
    date: "2026-12-27",
    code: `const replies = [
  { match: /^(halo|hai|pagi|siang|malam)$/i, text: 'Halo juga! Ada yang bisa dibantu?' },
  { match: /^(admin|owner)$/i, text: 'Hubungi owner lewat pesan pribadi ya.' },
  { match: /^link grup$/i, text: 'Link grup ada di deskripsi grup.' }
];

export function autoReply(m, ctx) {
  if (!m.body) return false;
  for (const rule of replies) {
    if (rule.match.test(m.body.trim())) {
      ctx.reply(rule.text);
      return true;
    }
  }
  return false;
}`
  },
  {
    id: "format-rupiah-js",
    title: "format-rupiah.js",
    filename: "format-rupiah.js",
    desc: "Format angka menjadi Rupiah dan format tanggal Bahasa Indonesia yang rapi untuk struk, katalog, dan laporan.",
    lang: "js", langLabel: "JavaScript", category: "Util",
    tags: ["format", "rupiah", "tanggal", "util"],
    date: "2026-12-28",
    code: `export function rupiah(n) {
  return 'Rp' + Number(n).toLocaleString('id-ID');
}

export function tanggalID(date = new Date()) {
  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

console.log(rupiah(1500000));   // Rp1.500.000
console.log(tanggalID());       // Senin, 28 Desember 2026`
  },
  {
    id: "qr-generator-py",
    title: "qr-generator.py",
    filename: "qr-generator.py",
    desc: "Membuat QR code dari teks atau URL dengan Python. Hasilnya disimpan sebagai file gambar PNG.",
    lang: "py", langLabel: "Python", category: "Util",
    tags: ["qr", "python", "qrcode", "gambar"],
    date: "2026-12-29",
    code: `import qrcode

def buat_qr(teks, nama_file="qr.png"):
    img = qrcode.make(teks)
    img.save(nama_file)
    print("QR tersimpan ke:", nama_file)

if __name__ == "__main__":
    url = input("Masukkan URL / teks: ")
    buat_qr(url, "hasil-qr.png")`
  },
  {
    id: "scraper-headline-js",
    title: "scraper-headline.js",
    filename: "scraper-headline.js",
    desc: "Scraper headline berita sederhana: ambil judul dan tautan dari halaman, lalu kembalikan sebagai array objek bersih.",
    lang: "js", langLabel: "JavaScript", category: "Scraper",
    tags: ["scraper", "berita", "cheerio", "headline"],
    date: "2026-12-30",
    code: `import * as cheerio from 'cheerio';

export async function scrapeHeadlines(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'LangzzxCode/1.0' }
  });
  const html = await res.text();
  const $ = cheerio.load(html);

  const hasil = [];
  $('a').each((i, el) => {
    const judul = $(el).text().trim();
    const href = $(el).attr('href');
    if (judul.length > 20 && href) {
      hasil.push({ judul, url: new URL(href, url).href });
    }
  });
  return hasil.slice(0, 20);
}`
  }
];
