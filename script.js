const ADMIN_PASS = "admin123";
let isAdmin = false;
let chartKategori, chartLokasi;
let currentShareData = null;
let currentTab = 'semua';
let favoritList = JSON.parse(localStorage.getItem('favoritLoker')) || [];

const KATEGORI_LIST = [
  "Admin","Akuntansi","Arsitek","Barista","Beauty Advisor","Buruh","Business Development",
  "Call Center","Chef","Content Creator","Customer Service","Data Analyst","Data Entry",
  "Delivery","Desain Grafis","Digital Marketing","Driver","Editor","Engineer","Event Organizer",
  "Farmasi","Fashion","Finance","Fotografer","Guru","HRD","IT Support","Jurnalistik",
  "Kasir","Koki","Konsultan","Kurir","Legal","Logistik","Marketing","Mekanik","Montir",
  "Musisi","Notaris","Operator","Packing","Pekerja Sosial","Penerjemah","Perawat",
  "Pilot","Polisi","Programmer","Produksi","Proyek","Public Relations","Purchasing",
  "Quality Control","Resepsionis","Sales","Satpam","Sekretaris","Security","Sipil",
  "Social Media","Software Engineer","SPG","SPB","Supervisor","Surveyor","Teknisi",
  "Teknik Mesin","Teknik Elektro","Teknik Sipil","Teknik Industri","Teller","Terapis",
  "Tour Guide","Translator","Tukang","UI/UX Designer","Video Editor","Waiter","Warehouse",
  "Web Developer","Writer","Dokter","Dokter Gigi","Bidan","Apoteker","Psikolog",
  "Konselor","Terapis Wicara","Fisioterapi","Radiografer","Analis Kesehatan","Gizi",
  "Kebidanan","Keperawatan","Kedokteran Hewan","Petugas Lab","Sanitarian","Epidemiolog",
  "Ahli Gizi","Pekerja Pabrik","Cleaning Service","Office Boy","Housekeeping","Gardener",
  "Security","Pramugari","Pramugara","Baker","Butcher","Cashier","Tailor","Carpenter",
  "Electrician","Plumber","Painter","Welder","Driver Online","Ojek Online","Host Live"
].sort();

let dataLoker = JSON.parse(localStorage.getItem('dataLoker')) || [
  {
    posisi: "Frontend Developer", perusahaan: "Tech Nusantara", kategori: "Programmer", lokasi: "Jakarta Selatan",
    gaji: "Rp 8.000.000 - Rp 12.000.000", jenis: "Full Time",
    deskripsi: "Menguasai React.js, Next.js, TypeScript. Pengalaman 2 tahun. Bisa kerja remote/hybrid. BPJS + Bonus tahunan.",
    kontak: "6281234567890", tanggal: "1 Mei 2026 09:30", timestamp: 1746060600000, klik: 47, share: 12
  },
  {
    posisi: "Content Creator TikTok", perusahaan: "Kopi Senja", kategori: "Content Creator", lokasi: "Bandung",
    gaji: "Rp 4.500.000 + Bonus Viral", jenis: "Full Time",
    deskripsi: "Bikin konten FYP, edit video CapCut, ngerti trend. Punya HP bagus. Jam kerja fleksibel. Dapat kopi gratis tiap hari.",
    kontak: "6289876543210", tanggal: "30 Apr 2026 14:15", timestamp: 1745994900000, klik: 89, share: 34
  },
  {
    posisi: "Staff Gudang", perusahaan: "Anterin Express", kategori: "Warehouse", lokasi: "Tangerang",
    gaji: "Rp 3.200.000 - Rp 3.800.000", jenis: "Full Time",
    deskripsi: "Packing barang, scan resi, loading. Shift pagi/sore. Mess disediakan. Tunjangan makan & transport.",
    kontak: "628111222333", tanggal: "29 Apr 2026 08:00", timestamp: 1745894400000, klik: 23, share: 5
  }
];

function autoDeleteOldLoker() {
  const tigaBulanMs = 90 * 24 * 60 * 60 * 1000;
  const now = Date.now();
  const beforeLength = dataLoker.length;
  dataLoker = dataLoker.filter(l => {
    if (!l.timestamp) return true;
    return (now - l.timestamp) < tigaBulanMs;
  });
  if (dataLoker.length < beforeLength) {
    saveData();
    console.log(`Auto-delete: ${beforeLength - dataLoker.length} loker expired`);
  }
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const newTheme = current === 'light'? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
  document.querySelector('.icon-btn[onclick="toggleTheme()"]').innerText = newTheme === 'light'? '☀️' : '🌙';
  if (isAdmin) setTimeout(() => updateDashboard(), 100);
}

function toggleNotif() {
  if (!("Notification" in window)) {
    alert("Browser tidak mendukung notifikasi");
  } else if (Notification.permission === "granted") {
    new Notification("LOKER INDONESIA", { body: "Notifikasi aktif! Kamu akan dapat info loker terbaru" });
  } else if (Notification.permission!== "denied") {
    Notification.requestPermission().then(permission => {
      if (permission === "granted") toggleNotif();
    });
  }
}

function getTanggalLengkap() {
  const tgl = new Date();
  const bulan = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
  const jam = String(tgl.getHours()).padStart(2, '0');
  const menit = String(tgl.getMinutes()).padStart(2, '0');
  return `${tgl.getDate()} ${bulan[tgl.getMonth()]} ${tgl.getFullYear()} ${jam}:${menit}`;
}

function isLokerBaru(timestamp) {
  if (!timestamp) return false;
  const tujuhHariMs = 7 * 24 * 60 * 60 * 1000;
  return (Date.now() - timestamp) < tujuhHariMs;
}

function initKategori() {
  const katSelect = document.getElementById('kategori');
  const filterKat = document.getElementById('filterKategori');
  KATEGORI_LIST.forEach(k => {
    katSelect.innerHTML += `<option value="${k}">${k}</option>`;
    filterKat.innerHTML += `<option value="${k}">${k}</option>`;
  });
}

function saveData() { localStorage.setItem('dataLoker', JSON.stringify(dataLoker)); }
function saveFavorit() { localStorage.setItem('favoritLoker', JSON.stringify(favoritList)); }
function showLogin() { document.getElementById('loginModal').style.display = 'block'; }
function closeModal(id) { document.getElementById(id).style.display = 'none'; }

function login() {
  if (document.getElementById('passwordInput').value === ADMIN_PASS) {
    isAdmin = true; closeModal('loginModal');
    document.getElementById('loginBtn').innerHTML = '🚪 Logout';
    document.getElementById('loginBtn').onclick = logout;
    document.getElementById('loginBtn').className = 'btn-logout';
    document.getElementById('btnTambah').classList.remove('hidden');
    document.getElementById('dashboard').classList.remove('hidden');
    loadLoker(); updateDashboard();
  } else { alert('Password salah!'); }
}

function logout() {
  isAdmin = false;
  document.getElementById('loginBtn').innerHTML = '🔐 Login Admin';
  document.getElementById('loginBtn').onclick = showLogin;
  document.getElementById('loginBtn').className = 'btn-login';
  document.getElementById('btnTambah').classList.add('hidden');
  document.getElementById('dashboard').classList.add('hidden');
  loadLoker();
}

function updateDashboard() {
  document.getElementById('totalLoker').innerText = dataLoker.length;
  const totalKlik = dataLoker.reduce((sum, l) => sum + (l.klik || 0), 0);
  document.getElementById('totalKlik').innerText = totalKlik;
  const totalShare = dataLoker.reduce((sum, l) => sum + (l.share || 0), 0);
  document.getElementById('totalShare').innerText = totalShare;
  const katAktif = [...new Set(dataLoker.map(l => l.kategori))].length;
  document.getElementById('totalKategori').innerText = katAktif;

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const gridColor = isDark? 'rgba(59, 130, 246, 0.1)' : 'rgba(148, 163, 184, 0.2)';
  const textColor = isDark? '#94a3b8' : '#64748b';

  const katCount = {};
  dataLoker.forEach(l => katCount[l.kategori] = (katCount[l.kategori] || 0) + 1);
  const topKat = Object.entries(katCount).sort((a,b) => b[1]-a[1]).slice(0,8);
  if (chartKategori) chartKategori.destroy();

  const ctx1 = document.getElementById('chartKategori').getContext('2d');
  const gradient1 = ctx1.createLinearGradient(0, 0, 0, 300);
  gradient1.addColorStop(0, 'rgba(59, 130, 246, 0.8)');
  gradient1.addColorStop(1, 'rgba(59, 130, 246, 0.1)');

  chartKategori = new Chart(ctx1, {
    type: 'line',
    data: {
      labels: topKat.map(k => k[0]),
      datasets: [{
        label: 'Jumlah Loker',
        data: topKat.map(k => k[1]),
        borderColor: '#3b82f6',
        backgroundColor: gradient1,
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#3b82f6',
        pointBorderColor: isDark? '#0f1115' : '#fff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        shadowOffsetX: 0,
        shadowOffsetY: 0,
        shadowBlur: 10,
        shadowColor: 'rgba(59, 130, 246, 0.5)'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: isDark? 'rgba(15, 17, 21, 0.9)' : 'rgba(255, 255, 255, 0.95)',
          titleColor: isDark? '#f1f5f9' : '#1e293b',
          bodyColor: isDark? '#94a3b8' : '#64748b',
          borderColor: 'rgba(59, 130, 246, 0.3)',
          borderWidth: 1,
          padding: 12,
          displayColors: false
        }
      },
      scales: {
        x: {
          ticks: { color: textColor, font: { size: 11 } },
          grid: { display: false }
        },
        y: {
          ticks: { color: textColor, font: { size: 11 } },
          grid: { color: gridColor, drawBorder: false },
          beginAtZero: true
        }
      }
    }
  });

  const lokCount = {};
  dataLoker.forEach(l => lokCount[l.lokasi] = (lokCount[l.lokasi] || 0) + 1);
  const topLok = Object.entries(lokCount).sort((a,b) => b[1]-a[1]).slice(0,6);
  if (chartLokasi) chartLokasi.destroy();

  chartLokasi = new Chart(document.getElementById('chartLokasi'), {
    type: 'doughnut',
    data: {
      labels: topLok.map(l => l[0]),
      datasets: [{
        data: topLok.map(l => l[1]),
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(139, 92, 246, 0.8)',
          'rgba(6, 182, 212, 0.8)'
        ],
        borderColor: isDark? '#0f1115' : '#fff',
        borderWidth: 3,
        hoverBorderWidth: 4,
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '65%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: textColor,
            font: { size: 11 },
            padding: 15,
            usePointStyle: true,
            pointStyle: 'circle'
          }
        },
        tooltip: {
          backgroundColor: isDark? 'rgba(15, 17, 21, 0.9)' : 'rgba(255, 255, 255, 0.95)',
          titleColor: isDark? '#f1f5f9' : '#1e293b',
          bodyColor: isDark? '#94a3b8' : '#64748b',
          borderColor: 'rgba(59, 130, 246, 0.3)',
          borderWidth: 1,
          padding: 12
        }
      }
    }
  });
}

function switchTab(tab) {
  currentTab = tab;
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');
  loadLoker();
}

function toggleFavorit(index) {
  const idx = favoritList.indexOf(index);
  if (idx > -1) favoritList.splice(idx, 1);
  else favoritList.push(index);
  saveFavorit();
  loadLoker();
}

function showForm(index = null) {
  document.getElementById('formModal').style.display = 'block';
  if (index!== null) {
    document.getElementById('formTitle').innerText = 'Edit Loker';
    document.getElementById('editIndex').value = index;
    const l = dataLoker[index];
    posisi.value = l.posisi; perusahaan.value = l.perusahaan; kategori.value = l.kategori;
    lokasi.value = l.lokasi; gaji.value = l.gaji; jenis.value = l.jenis;
    deskripsi.value = l.deskripsi; kontak.value = l.kontak;
  } else {
    document.getElementById('formTitle').innerText = 'Tambah Loker Baru';
    document.getElementById('editIndex').value = '';
    document.querySelectorAll('#formModal input, #formModal textarea').forEach(i => i.value = '');
    document.getElementById('rawLokerText').value = '';
    kategori.value = KATEGORI_LIST[0];
  }
}

function parseLokerAI() {
  const rawText = document.getElementById('rawLokerText').value.trim();
  if (!rawText) {
    alert('Paste dulu teks lokernya Dok!');
    return;
  }

  let text = rawText.toLowerCase();

  let posisi = '';
  const posisiMatch = rawText.match(/(?:dibutuhkan|dicari|lowongan|butuh|posi?si|job|vacancy)[:\s]+([^\n\r]+)/i);
  if (posisiMatch) posisi = posisiMatch[1].trim();
  else {
    const lines = rawText.split('\n').filter(l => l.trim().length > 3);
    posisi = lines.find(line =>
!line.match(/rp|gaji|hub|wa|kontak|lokasi|alamat|\d{10,}|\[|\]/i) &&
!line.match(/^\s*\+?62/) &&
     line.length < 80
    ) || lines[0];
    posisi = posisi.trim();
  }
  document.getElementById('posisi').value = posisi.replace(/^(posisi|job|vacancy)\s*[:\-]?\s*/i, '');

  let perusahaan = '';
  const ptMatch = rawText.match(/(PT|CV|UD|Toko|Kedai|Warung|LEIT|[\[][^\]]+[\]])\s*[^\n\r,]*/i);
  const diMatch = rawText.match(/\bdi\s+([A-Z][^\n\r,]+)/);
  if (ptMatch) perusahaan = ptMatch[0].trim();
  else if (diMatch) perusahaan = diMatch[1].trim();
  else perusahaan = 'Perusahaan';
  document.getElementById('perusahaan').value = perusahaan;

  let gaji = '';
  const gajiMatch = rawText.match(/(?:gaji|salary|upah|fee|income)[\s:]*([^\n\r]+)|rp\s*[\d.,]+\s*-\s*[\d.,]+|rp\s*[\d.,]+\s*(jt|juta|ribu|rb|k)?|[\d.,]+\s*-\s*[\d.,]+\s*(jt|juta|ribu|rb|k)/i);
  if (gajiMatch) {
    gaji = gajiMatch[0].replace(/gaji|salary|upah|fee|income/i, '').trim();
    gaji = gaji.replace(/\b(k)\b/gi, '000').replace(/\b(jt|juta)\b/gi, '000000').replace(/\b(rb|ribu)\b/gi, '000');
    gaji = gaji.replace(/(\d{4,})/g, (match) => parseInt(match).toLocaleString('id-ID'));
    if (!gaji.toLowerCase().includes('rp') && gaji.match(/\d/)) gaji = 'Rp ' + gaji;
  }
  document.getElementById('gaji').value = gaji || 'Negosiasi';

  let lokasi = '';
  const kotaMatch = rawText.match(/(KELAPA GADING|JAKARTA UTARA|JAKARTA SELATAN|JAKARTA BARAT|JAKARTA TIMUR|JAKARTA PUSAT|JAKARTA|BANDUNG|SURABAYA|MEDAN|BEKASI|TANGERANG|DEPOK|SEMARANG|PALEMBANG|MAKASSAR|BOGOR|BATAM|PEKANBARU|MALANG|PADANG|DENPASAR|SAMARINDA|BALIKPAPAN)/i);
  const lokasiMatch = rawText.match(/(?:lokasi|alamat|daerah|area|penempatan|domisili|tempat|berlokasi)[:\s]+([^\n\r]+)/i);
  if (lokasiMatch) lokasi = lokasiMatch[1].trim();
  else if (kotaMatch) lokasi = kotaMatch[0].split(' ').map(k => k.charAt(0).toUpperCase() + k.slice(1).toLowerCase()).join(' ');
  document.getElementById('lokasi').value = lokasi || 'Jakarta';

  let kontak = '';
  const waMatch = rawText.match(/(?:wa|whatsapp|hub|hubungi|kontak|cp|telp|hp|phone|nomor)?[\s:]*(\+?62\s?\d[\d\s\-]{8,13}|08\d{8,11})/i);
  if (waMatch) {
    kontak = waMatch[0].replace(/[^0-9]/g, '');
    if (kontak.startsWith('08')) kontak = '62' + kontak.substring(1);
    if (!kontak.startsWith('62') && kontak.length >= 9) kontak = '62' + kontak;
  }
  document.getElementById('kontak').value = kontak;

  if (text.includes('part time') || text.includes('paruh waktu') || text.includes('part-time')) document.getElementById('jenis').value = 'Part Time';
  else if (text.includes('freelance') || text.includes('project') || text.includes('lepas')) document.getElementById('jenis').value = 'Freelance';
  else if (text.includes('magang') || text.includes('intern') || text.includes('internship')) document.getElementById('jenis').value = 'Magang';
  else if (text.includes('kontrak')) document.getElementById('jenis').value = 'Kontrak';
  else document.getElementById('jenis').value = 'Full Time';

  const posLower = posisi.toLowerCase();
  let kat = 'Admin';
  if (posLower.match(/programmer|developer|it|engineer|software|coding|web|backend|frontend/)) kat = 'Programmer';
  else if (posLower.match(/design|grafis|ui|ux|figma|corel|photoshop/)) kat = 'Desain Grafis';
  else if (posLower.match(/marketing|sales|digital|seo/)) kat = 'Digital Marketing';
  else if (posLower.match(/cs|customer|call center|admin|receptionist|cro|relationship/)) kat = 'Customer Service';
  else if (posLower.match(/guru|pengajar|tutor|teacher/)) kat = 'Guru';
  else if (posLower.match(/driver|supir|kurir|delivery|ojek/)) kat = 'Driver';
  else if (posLower.match(/barista|kopi/)) kat = 'Barista';
  else if (posLower.match(/content|creator|tiktok|ig|socmed|social media/)) kat = 'Content Creator';
  else if (posLower.match(/gudang|warehouse|packing|operator|produksi/)) kat = 'Warehouse';
  else if (posLower.match(/akuntan|accounting|keuangan|finance|pajak/)) kat = 'Akuntansi';
  else if (posLower.match(/hrd|recruitment|personalia|hr/)) kat = 'HRD';
  else if (posLower.match(/kasir|cashier/)) kat = 'Kasir';
  else if (posLower.match(/teknisi|montir|mekanik|listrik/)) kat = 'Teknisi';
  else if (posLower.match(/chef|koki|masak|cook/)) kat = 'Chef';
  else if (posLower.match(/security|satpam|keamanan/)) kat = 'Security';
  else if (posLower.match(/waiter|waitress|pelayan/)) kat = 'Waiter';
  else if (posLower.match(/spg|spb|promotor/)) kat = 'SPG';
  document.getElementById('kategori').value = kat;

  let deskripsi = rawText;

  deskripsi = deskripsi
.replace(new RegExp(posisi, 'gi'), '')
.replace(new RegExp(perusahaan.replace(/[[\]]/g, '\\$&'), 'gi'), '')
.replace(/(?:gaji|salary|upah|fee|income)[\s:]*[^\n\r]+/gi, '')
.replace(/(?:lokasi|alamat|daerah|area|penempatan|domisili|tempat|berlokasi)[:\s]+[^\n\r]+/gi, '')
.replace(/(?:wa|whatsapp|hub|hubungi|kontak|cp|telp|hp|phone|nomor)?[\s:]*(\+?62\s?\d[\d\s\-]{8,13}|08\d{8,11})/gi, '')
.replace(/rp\s*[\d.,]+\s*-\s*[\d.,]+/gi, '')
.replace(/^\s*\d+\s*$/gm, '');

  deskripsi = deskripsi
.replace(/pendidi\s+kan/gi, 'pendidikan')
.replace(/leadershi\s+p/gi, 'leadership')
.replace(/speakingl/gi, 'speaking')
.replace(/customner/gi, 'customer')
.replace(/ms\s+office/gi, 'Ms Office')
.replace(/ms\s+excel/gi, 'Ms Excel')
.replace(/ms\s+word/gi, 'Ms Word')
.replace(/\bsl\b/gi, 'S1')
.replace(/\s+-\s+/g, ' - ');

  deskripsi = deskripsi
.replace(/jangan lupa share.*/gi, '')
.replace(/tag teman.*/gi, '')
.replace(/ayo buruan.*/gi, '')
.replace(/segera daftar.*/gi, '')
.replace(/share ke.*/gi, '')
.replace(/cocok dengan posisi ini.*/gi, '')
.replace(/bantu kami.*/gi, 'Bantu kami menciptakan lingkungan belajar yang menyenangkan untuk para pemimpin masa depan!');

  deskripsi = deskripsi
.replace(/([.!?])\s+([A-Z])/g, '$1\n\n$2')
.replace(/kami sedang mencari/gi, '\n\nKami sedang mencari')
.replace(/sebagai cro,?/gi, '\n\nSebagai CRO,')
.replace(/kualifikasi:/gi, '\n\nKualifikasi:\n')
.replace(/jadwal & lokasi kerja:/gi, '\n\nJadwal & Lokasi Kerja:\n')
.replace(/cara melamar\?.*/gi, '\n\nCara Melamar: Sesuai instruksi di photo.')
.replace(/([a-z])\.\s*([A-Z][a-z]+\s*:)/g, '$1.\n\n$2')
.replace(/\n{3,}/g, '\n\n')
.trim();

  const lines = deskripsi.split('\n');
  let inKualifikasi = false;
  deskripsi = lines.map(line => {
    if (line.match(/kualifikasi:/i)) inKualifikasi = true;
    if (line.match(/jadwal|cara melamar/i)) inKualifikasi = false;

    if (inKualifikasi && line.match(/^(wanita|pendidikan|familiar|mampu|memiliki|sabar|diutamakan)/i) &&!line.startsWith('-')) {
      return '- ' + line.trim();
    }
    return line;
  }).join('\n').replace(/\n{3,}/g, '\n\n').trim();

  document.getElementById('deskripsi').value = deskripsi || 'Detail pekerjaan menyusul via WA';

  alert('✅ BERHASIL DI-PARSE! Udah serapi chat gw tadi Dok');
}
function saveLoker() {
  const loker = {
    posisi: posisi.value, perusahaan: perusahaan.value, kategori: kategori.value,
    lokasi: lokasi.value, gaji: gaji.value, jenis: jenis.value, deskripsi: deskripsi.value,
    kontak: kontak.value, tanggal: getTanggalLengkap(), timestamp: Date.now(), klik: 0, share: 0
  };
  if (!loker.posisi ||!loker.perusahaan) {
    alert('Posisi dan Perusahaan wajib diisi Dok!');
    return;
  }
  const idx = document.getElementById('editIndex').value;
  if (idx === '') dataLoker.unshift(loker); else {
    loker.tanggal = dataLoker[idx].tanggal;
    loker.timestamp = dataLoker[idx].timestamp || Date.now();
    loker.klik = dataLoker[idx].klik || 0;
    loker.share = dataLoker[idx].share || 0;
    dataLoker[idx] = loker;
  }
  saveData(); closeModal('formModal'); loadLoker(); updateFilter();
  if(isAdmin) updateDashboard();
  alert('Loker berhasil disimpan!');
}

function hapusLoker(index) {
  if (confirm('Yakin hapus loker ini?')) {
    dataLoker.splice(index, 1); saveData(); loadLoker(); updateFilter();
    if(isAdmin) updateDashboard();
  }
}

function copyWA(nomor) {
  navigator.clipboard.writeText(nomor);
  alert('Nomor WA ' + nomor + ' sudah disalin!');
}

function trackKlik(index) {
  dataLoker[index].klik = (dataLoker[index].klik || 0) + 1;
  saveData();
  if(isAdmin) updateDashboard();
}

function showShareModal(index) {
  currentShareData = dataLoker[index];
  const l = currentShareData;
  const shareUrl = window.location.href.split('#')[0] + '#loker-' + index;

  document.getElementById('sharePreview').innerHTML = `
    <h3>${l.posisi}</h3>
    <p><strong>${l.perusahaan}</strong> • ${l.lokasi}</p>
    <p>${l.gaji} • ${l.jenis} • ${l.kategori}</p>
    <p style="margin-top:0.8rem;color:var(--text-sec)">${l.deskripsi.substring(0,100)}...</p>
  `;

  const text = `🔥 LOWONGAN KERJA TERBARU 🔥

${l.posisi}
${l.perusahaan}
📍 ${l.lokasi}
💰 ${l.gaji}
📌 ${l.jenis} • ${l.kategori}

${l.deskripsi}

Hubungi HRD:
https://wa.me/${l.kontak}

Info loker lainnya:
LOKER INDONESIA
${shareUrl}

#loker #lowongankerja #${l.kategori.replace(/\s/g,'')} #${l.lokasi.replace(/\s/g,'')}`;

  document.getElementById('shareText').innerText = text;
  document.getElementById('shareModal').style.display = 'block';

  dataLoker[index].share = (dataLoker[index].share || 0) + 1;
  saveData();
  if(isAdmin) updateDashboard();
}

function shareWA() {
  const text = encodeURIComponent(document.getElementById('shareText').innerText);
  window.open(`https://wa.me/?text=${text}`, '_blank');
}

function copyShareText() {
  navigator.clipboard.writeText(document.getElementById('shareText').innerText);
  alert('Teks berhasil disalin! Tinggal paste di IG/FB/LinkedIn');
}

function nativeShare() {
  const l = currentShareData;
  if (navigator.share) {
    navigator.share({
      title: `Loker: ${l.posisi} - ${l.perusahaan}`,
      text: document.getElementById('shareText').innerText,
      url: window.location.href
    });
  } else {
    copyShareText();
    alert('Browser tidak support share langsung. Teks sudah disalin ya!');
  }
}

function downloadImage() {
  alert('Fitur download gambar coming soon! Sementara copy text aja ya Dok 😊');
}

function updateFilter() {
  const lokasiSet = [...new Set(dataLoker.map(l => l.lokasi))].sort();
  document.getElementById('filterLokasi').innerHTML = '<option value="">Semua Lokasi</option>' +
    lokasiSet.map(l => `<option value="${l}">${l}</option>`).join('');
}

function filterLoker() {
  const search = searchInput.value.toLowerCase();
  const kategori = filterKategori.value;
  const lokasi = filterLokasi.value;
  let filtered = dataLoker.filter(l =>
    (l.posisi.toLowerCase().includes(search) || l.perusahaan.toLowerCase().includes(search)) &&
    (kategori === '' || l.kategori === kategori) &&
    (lokasi === '' || l.lokasi === lokasi)
  );
  if (currentTab === 'favorit') {
    filtered = filtered.filter((l, idx) => favoritList.includes(dataLoker.indexOf(l)));
  }
  renderLoker(filtered);
}

function toggleDesc(btn) {
  const descEl = btn.previousElementSibling;
  const fullText = btn.getAttribute('data-full');
  const shortText = btn.getAttribute('data-short');

  if (btn.innerText === 'Baca Selengkapnya') {
    descEl.innerText = fullText;
    btn.innerText = 'Sembunyikan';
  } else {
    descEl.innerText = shortText;
    btn.innerText = 'Baca Selengkapnya';
  }
}

function renderLoker(data) {
  const container = document.getElementById('loker-list');
  if (data.length === 0) {
    container.innerHTML = '<p class="loading">Loker tidak ditemukan</p>'; return;
  }
  container.innerHTML = data.map((loker, index) => {
    const realIndex = dataLoker.indexOf(loker);
    const isFav = favoritList.includes(realIndex);
    const isLongDesc = loker.deskripsi.length > 200;
    const shortDesc = isLongDesc? loker.deskripsi.substring(0, 200) + '...' : loker.deskripsi;
    const isBaru = isLokerBaru(loker.timestamp);

    const escapedFull = loker.deskripsi.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    const escapedShort = shortDesc.replace(/"/g, '&quot;').replace(/'/g, '&#39;');

    return `
    <div class="loker-card" id="card-${realIndex}">
      <div class="card-header">
        <div>
          ${isBaru? '<span class="badge badge-baru">🔥 BARU</span>' : ''}
          <span class="badge badge-primary">${loker.jenis}</span>
          <span class="badge">${loker.lokasi}</span>
          <span class="badge badge-success">${loker.kategori}</span>
          <span class="badge">${loker.tanggal || 'Baru'}</span>
          ${isAdmin? `<span class="badge" style="background:rgba(16,185,129,0.1);color:var(--success);border-color:rgba(16,185,129,0.3)">👁️ ${loker.klik || 0}</span>` : ''}
        </div>
        <button class="fav-btn ${isFav? 'active' : ''}" onclick="toggleFavorit(${realIndex})">
          ${isFav? '❤️' : '🤍'}
        </button>
      </div>

      <h2>${loker.posisi}</h2>
      <p><strong>Perusahaan:</strong> ${loker.perusahaan}</p>
      <p><strong>Gaji:</strong> ${loker.gaji}</p>
      <p><strong>Kontak WA:</strong> ${loker.kontak}</p>

      <div class="card-desc">
        <p><strong>Deskripsi:</strong></p>
        <p class="desc-text">${shortDesc}</p>
        ${isLongDesc? `<button class="btn-readmore" data-full="${escapedFull}" data-short="${escapedShort}" onclick="toggleDesc(this)">Baca Selengkapnya</button>` : ''}
      </div>

      <div class="btn-group">
        <a href="https://wa.me/${loker.kontak}?text=Halo%20kak,%20saya%20mau%20lamar%20${encodeURIComponent(loker.posisi)}%20di%20${encodeURIComponent(loker.perusahaan)}.%20Apakah%20masih%20ada%20lowongan?" target="_blank" class="btn btn-primary" onclick="trackKlik(${realIndex})">💬 Chat WA</a>
        <button onclick="copyWA('${loker.kontak}')" class="btn btn-outline">📋 Copy WA</button>
        <button onclick="showShareModal(${realIndex})" class="btn btn-outline">📤 Bagikan</button>
        ${isAdmin? `
          <button onclick="showForm(${realIndex})" class="btn btn-outline">✏️ Edit</button>
          <button onclick="hapusLoker(${realIndex})" class="btn btn-danger">🗑️ Hapus</button>
        ` : ''}
      </div>
    </div>`;
  }).join('');
}

function loadLoker() {
  let dataToShow = dataLoker;
  if (currentTab === 'favorit') {
    dataToShow = dataLoker.filter((l, idx) => favoritList.includes(idx));
  }
  renderLoker(dataToShow);
}

document.addEventListener('DOMContentLoaded', function() {
  autoDeleteOldLoker();

  const savedTheme = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  document.querySelector('.icon-btn[onclick="toggleTheme()"]').innerText = savedTheme === 'light'? '☀️' : '🌙';
  initKategori();
  loadLoker();
  updateFilter();
});
