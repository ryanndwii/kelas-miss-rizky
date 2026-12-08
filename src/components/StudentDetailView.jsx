import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Plus, 
  Download, 
  Edit2, 
  Trash2, 
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  X,
  BookOpen
} from 'lucide-react';
import AvatarIcon from './AvatarIcon';
import ModalConfirmDelete from './ModalConfirmDelete';

const STATUS_PILL_STYLES = {
  'Dikuasai': 'bg-[#E7F8F0] text-[#1EB564]',
  'Dipelajari': 'bg-[#F0ECFA] text-[#7861C4]',
  'Perlu diulang': 'bg-[#FEF1D6] text-[#E67E22]',
  'Belum dipelajari': 'bg-[#F1F3F5] text-[#868E96]'
};

const NEXT_STATUS = {
  'Belum dipelajari': 'Dipelajari',
  'Dipelajari': 'Dikuasai',
  'Dikuasai': 'Perlu diulang',
  'Perlu diulang': 'Dipelajari'
};

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
];

// Helper kalkulasi durasi jam desimal dan rincian menit
const formatHoursDisplay = (totalMinutes) => {
  const min = parseInt(totalMinutes, 10) || 0;
  if (min === 0) return '0 jam';
  const dec = (min / 60).toFixed(2).replace(/\.00$/, '');
  return `${dec} jam`;
};

export default function StudentDetailView({ 
  student, 
  onBack, 
  onOpenEditAvatar, 
  onDeleteStudent,
  onOpenAddActivity,
  onOpenEditActivity,
  onDeleteActivity,
  onAddStudentMaterial,
  onUpdateMaterial,
  onDeleteStudentMaterial 
}) {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonthIndex, setCurrentMonthIndex] = useState(today.getMonth());
  const [activeCalDate, setActiveCalDate] = useState(null);

  // State Modal Hapus Tema Seragam
  const [isDeleteStudentModalOpen, setIsDeleteStudentModalOpen] = useState(false);
  const [deletingActivityId, setDeletingActivityId] = useState(null);
  const [deletingStudentMaterialId, setDeletingStudentMaterialId] = useState(null);

  // State Modal Tambah / Edit Materi Siswa
  const [isMatModalOpen, setIsMatModalOpen] = useState(false);
  const [editingMat, setEditingMat] = useState(null);
  const [matTitle, setMatTitle] = useState('');
  const [matStatus, setMatStatus] = useState('Dipelajari');

  const activities = student?.activities || [];
  const materialsList = student?.materials || [];

  const currentMonthLabel = `${MONTH_SHORT[currentMonthIndex]} ${currentYear}`;

  const handlePrevMonth = () => {
    setActiveCalDate(null);
    if (currentMonthIndex === 0) {
      setCurrentMonthIndex(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonthIndex(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    setActiveCalDate(null);
    if (currentMonthIndex === 11) {
      setCurrentMonthIndex(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonthIndex(prev => prev + 1);
    }
  };

  const filteredActivities = activities.filter((act) => {
    if (!act.month) return false;
    return act.month.includes(currentMonthLabel) || 
           act.month.includes(`${MONTH_NAMES[currentMonthIndex]} ${currentYear}`);
  });

  const activeDaysInMonth = new Set(
    filteredActivities.map((act) => parseInt(act.date, 10))
  );

  const firstDayOfMonth = new Date(currentYear, currentMonthIndex, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonthIndex + 1, 0).getDate();

  // Hitung durasi bulan ini & keseluruhan dengan jam desimal akurat
  const monthMinutes = filteredActivities.reduce((a, c) => a + (parseInt(c.duration, 10) || 0), 0);
  const allMinutes = activities.reduce((acc, a) => acc + (parseInt(a.duration, 10) || 0), 0);

  const handleOpenAddMat = () => {
    setEditingMat(null);
    setMatTitle('');
    setMatStatus('Dipelajari');
    setIsMatModalOpen(true);
  };

  const handleOpenEditMat = (mat) => {
    setEditingMat(mat);
    setMatTitle(mat.title);
    setMatStatus(mat.status);
    setIsMatModalOpen(true);
  };

  const handleSaveStudentMaterial = (e) => {
    e.preventDefault();
    if (!matTitle.trim()) return;

    if (editingMat) {
      onUpdateMaterial(student.id, editingMat.id, {
        title: matTitle.trim(),
        status: matStatus
      });
    } else {
      onAddStudentMaterial(student.id, {
        title: matTitle.trim(),
        status: matStatus
      });
    }
    setIsMatModalOpen(false);
  };

  const handleExportPDF = () => {
    const totalMinutes = activities.reduce((acc, a) => acc + (parseInt(a.duration, 10) || 0), 0);
    const totalHours = (totalMinutes / 60).toFixed(2).replace(/\.00$/, '');

    const printWindow = window.open('', '_blank');
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Laporan Aktivitas Belajar - ${student.name}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');
          body { 
            font-family: 'Nunito', 'Segoe UI', Tahoma, sans-serif; 
            padding: 35px; 
            color: #35264E; 
            margin: 0;
            background: #FFFFFF;
          }
          .no-print-bar { 
            display: flex; 
            justify-content: space-between; 
            align-items: center; 
            margin-bottom: 25px; 
            padding-bottom: 15px; 
            border-bottom: 2px dashed #E2E8F0; 
          }
          .btn { 
            padding: 10px 22px; 
            border-radius: 999px; 
            font-weight: 800; 
            font-size: 13px; 
            cursor: pointer; 
            border: none; 
            transition: all 0.2s;
          }
          .btn-back { background: #F1F5F9; color: #475569; }
          .btn-print { background: #BA5BC9; color: white; box-shadow: 0 4px 14px rgba(186,91,201,0.35); }
          .header { 
            text-align: center; 
            background: linear-gradient(135deg, #FCE1EB 0%, #E1DCFA 100%);
            padding: 24px;
            border-radius: 24px;
            margin-bottom: 25px;
            border: 1px solid rgba(186,91,201,0.2);
          }
          .header h1 { 
            margin: 0; 
            color: #581C87; 
            font-size: 26px; 
            font-weight: 900;
            letter-spacing: -0.5px;
          }
          .header p { 
            margin: 6px 0 0; 
            color: #7E57C2; 
            font-size: 13px; 
            font-weight: 700;
          }
          .info-grid { 
            display: grid; 
            grid-template-columns: repeat(3, 1fr); 
            gap: 12px; 
            margin-bottom: 30px; 
          }
          .info-card {
            background: #FAF8FD;
            padding: 14px 18px;
            border-radius: 16px;
            border: 1px solid #EDE7F6;
          }
          .info-card span {
            display: block;
            font-size: 11px;
            font-weight: 700;
            color: #8E7BB0;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          .info-card strong {
            display: block;
            font-size: 16px;
            font-weight: 900;
            color: #2E1F47;
            margin-top: 3px;
          }
          table { 
            width: 100%; 
            border-collapse: separate; 
            border-spacing: 0;
            border-radius: 18px;
            overflow: hidden;
            box-shadow: 0 4px 16px rgba(100,50,150,0.04);
            border: 1px solid #E9DDF8;
          }
          th { 
            background: linear-gradient(90deg, #BA5BC9, #9C51B6); 
            color: white; 
            padding: 14px 16px; 
            font-size: 13px; 
            font-weight: 800;
            text-align: left; 
          }
          td { 
            padding: 13px 16px; 
            border-bottom: 1px solid #F1EBF9; 
            font-size: 13px; 
            font-weight: 600;
            color: #403258;
          }
          tr:nth-child(even) td { background-color: #FCF9FE; }
          tr:last-child td { border-bottom: none; }
          .badge-duration { 
            display: inline-block; 
            padding: 4px 12px; 
            border-radius: 999px; 
            font-size: 11px; 
            font-weight: 800; 
            background: #E1DCFA; 
            color: #6B21A8; 
          }
          @media print {
            .no-print-bar { display: none !important; }
            body { padding: 15px; }
          }
        </style>
      </head>
      <body>
        <div class="no-print-bar">
          <button class="btn btn-back" onclick="window.close()">← Kembali</button>
          <button class="btn btn-print" onclick="window.print()">Cetak / Simpan PDF</button>
        </div>

        <div class="header">
          <h1>LAPORAN AKTIVITAS BELAJAR SISWA</h1>
          <p>Kelas Miss Rizky &bull; Periode: ${MONTH_NAMES[currentMonthIndex]} ${currentYear}</p>
        </div>

        <div class="info-grid">
          <div class="info-card">
            <span>Nama Lengkap</span>
            <strong>${student.name}</strong>
          </div>
          <div class="info-card">
            <span>Jenjang / Kelas</span>
            <strong>${student.grade}</strong>
          </div>
          <div class="info-card">
            <span>Status Murid</span>
            <strong style="color: #1EB564;">${student.status}</strong>
          </div>
          <div class="info-card">
            <span>Sesi Bulan Ini</span>
            <strong>${filteredActivities.length} Pertemuan</strong>
          </div>
          <div class="info-card">
            <span>Total Pertemuan</span>
            <strong>${activities.length} Sesi</strong>
          </div>
          <div class="info-card">
            <span>Total Durasi</span>
            <strong>${totalHours} Jam (${totalMinutes} Menit)</strong>
          </div>
        </div>

        <h3 style="color:#581C87; font-weight: 900; margin-bottom: 12px; font-size: 16px;">
          Rincian Riwayat Pembelajaran:
        </h3>
        <table>
          <thead>
            <tr>
              <th style="width: 22%;">Hari / Tanggal</th>
              <th style="width: 38%;">Topik Aktivitas</th>
              <th style="width: 25%;">Materi yang Didapatkan</th>
              <th style="width: 15%; text-align: center;">Durasi</th>
            </tr>
          </thead>
          <tbody>
            ${
              filteredActivities.length > 0 
                ? filteredActivities.map(act => `
                    <tr>
                      <td><strong>${act.day}, ${act.date} ${act.month || ''}</strong></td>
                      <td style="font-weight: 700; color: #2E1F47;">${act.title}</td>
                      <td style="color: #6B7280;">${act.desc || '-'}</td>
                      <td style="text-align: center;"><span class="badge-duration">${act.duration} mnt</span></td>
                    </tr>
                  `).join('')
                : '<tr><td colspan="4" style="text-align:center; color:#9CA3AF; padding: 25px;">Belum ada aktivitas tercatat pada periode ini.</td></tr>'
            }
          </tbody>
        </table>
      </body>
      </html>
    `;
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6 max-w-full">
      {/* Tombol Back */}
      <div>
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-white hover:bg-purple-50 text-[#7E57C2] font-black text-sm shadow-sm border border-purple-100 transition-all hover:scale-105 active:scale-95 group cursor-pointer"
        >
          <div className="w-7 h-7 rounded-full bg-[#EDE7F6] flex items-center justify-center group-hover:-translate-x-1 transition-transform">
            <ArrowLeft className="w-4 h-4 text-[#BA5BC9] stroke-[3]" />
          </div>
          <span>Kembali ke Halaman Utama</span>
        </button>
      </div>

      {/* Banner Profil Siswa */}
      <div className="bg-[#FCE1EB]/90 p-6 rounded-[28px] flex flex-col md:flex-row items-center justify-between gap-6 border border-pink-100 shadow-[0_4px_20px_rgba(252,225,235,0.4)]">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-full ring-4 ring-white shadow-md bg-white overflow-hidden flex items-center justify-center shrink-0">
            <AvatarIcon type={student.avatar} className="w-full h-full" />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#2E1F47]">{student.name}</h2>
            <p className="text-xs text-gray-500 font-bold mt-0.5">{student.grade}</p>
            <div className="flex flex-wrap items-center gap-2 mt-2.5">
              <span className={`px-3 py-0.5 text-xs font-black rounded-full ${student.status === 'Aktif' ? 'bg-[#E7F8F0] text-[#1EB564]' : 'bg-[#F0ECFA] text-[#7861C4]'}`}>
                {student.status}
              </span>
              <button
                onClick={onOpenEditAvatar}
                className="flex items-center gap-1 text-xs bg-white px-3 py-1 rounded-full font-bold text-gray-700 shadow-sm hover:bg-gray-50 border border-purple-100 transition-all hover:scale-105 cursor-pointer"
              >
                <Edit2 className="w-3 h-3 text-[#BA5BC9]" />
                <span>Ganti karakter / Edit</span>
              </button>
              <button
                onClick={() => setIsDeleteStudentModalOpen(true)}
                className="flex items-center gap-1 text-xs bg-rose-50 text-rose-600 hover:bg-rose-100 px-3 py-1 rounded-full font-bold border border-rose-200 transition-all hover:scale-105 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Hapus Murid</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-2 bg-white text-gray-700 px-5 py-2.5 rounded-full text-xs font-black shadow-sm hover:bg-gray-50 border border-purple-100 transition-all hover:scale-105 cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#BA5BC9]" />
            <span>Ekspor PDF</span>
          </button>
          <button
            onClick={onOpenAddActivity}
            className="flex items-center gap-2 bg-[#BA5BC9] hover:bg-[#AA49BA] text-white px-5 py-2.5 rounded-full text-xs font-black shadow-md shadow-purple-200 transition-all hover:scale-105 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>+ Tambah aktivitas</span>
          </button>
        </div>
      </div>

      {/* Stat Card Siswa */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white p-5 rounded-[26px] border border-purple-50 shadow-sm space-y-2">
          <span className="text-[11px] font-extrabold text-gray-500 bg-gray-100 px-3 py-0.5 rounded-full">
            {MONTH_NAMES[currentMonthIndex]} {currentYear}
          </span>
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="bg-[#E1DCFA] p-4 rounded-2xl">
              <div className="text-2xl font-black text-[#2E1F47]">{filteredActivities.length}</div>
              <div className="text-xs text-gray-500 font-bold mt-0.5">Pertemuan bulan ini</div>
            </div>
            <div className="bg-[#FCE1EB] p-4 rounded-2xl">
              <div className="text-2xl font-black text-[#2E1F47]">
                {formatHoursDisplay(monthMinutes)}
              </div>
              <div className="text-xs text-gray-500 font-bold mt-0.5">
                {monthMinutes} menit durasi
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-[26px] border border-purple-50 shadow-sm space-y-2">
          <span className="text-[11px] font-extrabold text-amber-700 bg-amber-100 px-3 py-0.5 rounded-full">
            Keseluruhan
          </span>
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="bg-[#FEF6C7] p-4 rounded-2xl">
              <div className="text-2xl font-black text-[#2E1F47]">{student.totalSessions || activities.length}</div>
              <div className="text-xs text-gray-500 font-bold mt-0.5">Pertemuan</div>
            </div>
            <div className="bg-[#D5EDFA] p-4 rounded-2xl">
              <div className="text-2xl font-black text-[#2E1F47]">
                {formatHoursDisplay(allMinutes)}
              </div>
              <div className="text-xs text-gray-500 font-bold mt-0.5">
                {allMinutes} menit total
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bagian Bawah: Riwayat (Kiri) & Materi Siswa Lebih Lega + Kalender Mini Dinamis (Kanan) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Kolom Kiri: Riwayat Aktivitas */}
        <div className="lg:col-span-2 bg-white rounded-[28px] p-6 border border-purple-50 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-black text-xl text-[#2E1F47]">Riwayat</h3>
              <p className="text-xs text-gray-400 font-bold mt-0.5">
                Periode: {MONTH_NAMES[currentMonthIndex]} {currentYear}
              </p>
            </div>
            {activeCalDate && (
              <span className="text-xs font-black px-3 py-1 bg-purple-100 text-[#BA5BC9] rounded-full">
                Filter Tanggal {activeCalDate} Aktif
              </span>
            )}
          </div>

          <div className="divide-y divide-gray-100">
            {filteredActivities.length === 0 ? (
              <p className="text-xs text-gray-400 py-8 text-center font-bold">
                Belum ada riwayat aktivitas di bulan {MONTH_NAMES[currentMonthIndex]} {currentYear}.
              </p>
            ) : (
              filteredActivities
                .filter(act => !activeCalDate || parseInt(act.date, 10) === activeCalDate)
                .map((act) => (
                  <div key={act.id} className="py-3.5 flex items-center justify-between group">
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-2xl bg-[#E1DCFA] flex flex-col items-center justify-center text-[#7E57C2] shrink-0">
                        <span className="text-[9px] font-black uppercase">{act.day}</span>
                        <span className="text-sm font-black leading-none">{act.date}</span>
                      </div>
                      <div>
                        <h5 className="font-black text-sm text-[#2E1F47]">{act.title}</h5>
                        <p className="text-xs text-gray-400 font-bold mt-0.5">{act.desc}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#E1DCFA] text-[#7E57C2] font-black text-xs">
                        {act.duration} mnt ({(parseInt(act.duration || 0, 10) / 60).toFixed(2)} jam)
                      </span>
                      <button
                        onClick={() => onOpenEditActivity(act)}
                        title="Edit Aktivitas"
                        className="p-1 rounded-lg text-gray-400 hover:text-[#BA5BC9] hover:bg-purple-50 transition-colors cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeletingActivityId(act.id)}
                        title="Hapus Aktivitas"
                        className="p-1 rounded-lg text-gray-400 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>

        {/* Kolom Kanan: Materi Siswa (Dibuat Lebih Besar & Jelas) + Kalender Mini */}
        <div className="space-y-5">
          {/* Box Materi Siswa yang Diperbesar */}
          <div className="bg-white rounded-[28px] p-6 border border-purple-50 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-1 border-b border-purple-50">
              <div>
                <h3 className="font-black text-lg text-[#2E1F47]">Materi Pembelajaran</h3>
                <p className="text-xs text-gray-400 font-bold">Dikuasai & Dipelajari ({materialsList.length} materi)</p>
              </div>
              <button
                onClick={handleOpenAddMat}
                className="flex items-center gap-1.5 bg-[#F5EEFB] hover:bg-[#EBDCF7] text-[#BA5BC9] px-3.5 py-1.5 rounded-full text-xs font-black transition-all hover:scale-105 cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3]" />
                <span>+ Tambah</span>
              </button>
            </div>

            {/* List Materi Siswa Lebih Luas & Teks Lebih Terbaca */}
            <div className="divide-y divide-gray-100 max-h-80 overflow-y-auto pr-1 space-y-1">
              {materialsList.length === 0 ? (
                <div className="text-center py-6 text-gray-400 space-y-1">
                  <BookOpen className="w-8 h-8 mx-auto text-purple-200" />
                  <p className="text-xs font-bold">Belum ada materi murid.</p>
                  <p className="text-[11px]">Klik "+ Tambah" untuk mencatat materi baru.</p>
                </div>
              ) : (
                materialsList.map((mat) => (
                  <div key={mat.id} className="pt-2.5 pb-2 flex items-center justify-between gap-2 group hover:bg-purple-50/30 rounded-xl px-2 transition-colors">
                    <span className="text-xs sm:text-sm font-black text-[#2E1F47] truncate max-w-[160px]" title={mat.title}>
                      {mat.title}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const next = NEXT_STATUS[mat.status] || 'Dipelajari';
                          onUpdateMaterial(student.id, mat.id, { status: next });
                        }}
                        className={`text-xs font-black px-3 py-1 rounded-full cursor-pointer hover:opacity-85 transition-all shadow-xs ${
                          STATUS_PILL_STYLES[mat.status] || 'bg-gray-100 text-gray-500'
                        }`}
                        title="Klik untuk ubah status materi"
                      >
                        {mat.status}
                      </button>
                      <button
                        onClick={() => handleOpenEditMat(mat)}
                        className="text-gray-300 hover:text-[#BA5BC9] p-1 cursor-pointer"
                        title="Edit nama materi"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeletingStudentMaterialId(mat.id)}
                        className="text-gray-300 hover:text-rose-500 p-1 cursor-pointer"
                        title="Hapus materi"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Kalender Mini Real-Time Dinamis */}
          <div className="bg-white rounded-[28px] p-5 border border-purple-50 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-[#BA5BC9]" />
                <h4 className="font-black text-sm text-[#2E1F47]">
                  {MONTH_NAMES[currentMonthIndex]} {currentYear}
                </h4>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  className="p-1 rounded-full hover:bg-purple-50 text-gray-500 hover:text-[#BA5BC9] transition-colors cursor-pointer"
                  title="Bulan sebelumnya"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  className="p-1 rounded-full hover:bg-purple-50 text-gray-500 hover:text-[#BA5BC9] transition-colors cursor-pointer"
                  title="Bulan berikutnya"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <p className="text-[10px] text-gray-400 font-bold mb-3">
              {activeDaysInMonth.size} hari aktif mengajar. Klik tanggal aktif untuk memfilter.
            </p>

            <div className="grid grid-cols-7 gap-1.5 text-center">
              {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((h, i) => (
                <span key={i} className="text-[10px] font-black text-gray-400 py-1">{h}</span>
              ))}

              {Array.from({ length: firstDayOfMonth }, (_, i) => (
                <div key={`empty-${i}`} className="h-7 w-7"></div>
              ))}

              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((dayNum) => {
                const hasActivity = activeDaysInMonth.has(dayNum);
                const isSelected = activeCalDate === dayNum;

                return (
                  <button
                    key={dayNum}
                    type="button"
                    onClick={() => {
                      if (hasActivity) {
                        setActiveCalDate(isSelected ? null : dayNum);
                      }
                    }}
                    disabled={!hasActivity}
                    className={`h-7 w-7 mx-auto rounded-full text-[11px] font-bold flex items-center justify-center transition-all ${
                      isSelected
                        ? 'bg-[#BA5BC9] text-white shadow-md scale-110 font-black ring-2 ring-purple-200'
                        : hasActivity
                        ? 'bg-[#E1DCFA] text-[#7E57C2] font-black hover:scale-110 cursor-pointer shadow-sm ring-1 ring-[#BA5BC9]/50'
                        : 'text-gray-300 hover:text-gray-400 cursor-default'
                    }`}
                    title={hasActivity ? `Ada sesi belajar di tanggal ${dayNum}` : ''}
                  >
                    {dayNum}
                  </button>
                );
              })}
            </div>

            {activeCalDate && (
              <div className="mt-3 pt-2 border-t border-purple-50 flex items-center justify-between text-[11px]">
                <span className="text-[#BA5BC9] font-bold">Filter tgl {activeCalDate}</span>
                <button
                  onClick={() => setActiveCalDate(null)}
                  className="text-gray-400 hover:text-gray-600 font-bold underline cursor-pointer"
                >
                  Tampilkan semua
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Tambah / Edit Materi Siswa Manual */}
      {isMatModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[28px] p-6 max-w-sm w-full shadow-2xl animate-in fade-in zoom-in duration-200">
            <h4 className="text-lg font-black text-[#2E1F47] mb-4 text-center">
              {editingMat ? 'Edit Materi Siswa' : 'Tambah Materi Siswa'}
            </h4>
            <form onSubmit={handleSaveStudentMaterial} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-500 block mb-1">Nama Materi</label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={matTitle}
                  onChange={(e) => setMatTitle(e.target.value)}
                  placeholder="Contoh: Pengurangan 1–10"
                  className="w-full bg-[#F6F4FB] rounded-xl px-4 py-2.5 text-xs font-bold text-[#2E1F47] outline-none focus:ring-2 focus:ring-[#BA5BC9]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 block mb-1">Status Penguasaan</label>
                <select
                  value={matStatus}
                  onChange={(e) => setMatStatus(e.target.value)}
                  className="w-full bg-[#F6F4FB] rounded-xl px-4 py-2.5 text-xs font-bold text-[#2E1F47] outline-none focus:ring-2 focus:ring-[#BA5BC9]"
                >
                  <option value="Dikuasai">Dikuasai</option>
                  <option value="Dipelajari">Dipelajari</option>
                  <option value="Perlu diulang">Perlu diulang</option>
                  <option value="Belum dipelajari">Belum dipelajari</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsMatModalOpen(false)}
                  className="px-4 py-2 rounded-full text-xs font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full text-xs font-black text-white bg-[#BA5BC9] hover:bg-[#AA49BA] cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Hapus Murid Tema Pastel Seragam */}
      <ModalConfirmDelete
        isOpen={isDeleteStudentModalOpen}
        title="Hapus Murid?"
        message={`Apakah kamu yakin ingin menghapus data murid ${student.name}? Seluruh data murid dan riwayatnya akan terhapus permanen.`}
        onCancel={() => setIsDeleteStudentModalOpen(false)}
        onConfirm={async () => {
          await onDeleteStudent(student.id);
          setIsDeleteStudentModalOpen(false);
        }}
      />

      {/* Modal Hapus Aktivitas Tema Pastel Seragam */}
      <ModalConfirmDelete
        isOpen={Boolean(deletingActivityId)}
        title="Hapus Aktivitas Belajar?"
        message="Aktivitas ini akan dihapus permanen dari riwayat belajar siswa."
        onCancel={() => setDeletingActivityId(null)}
        onConfirm={async () => {
          await onDeleteActivity(deletingActivityId);
          setDeletingActivityId(null);
        }}
      />

      {/* Modal Hapus Materi Siswa Tema Pastel Seragam */}
      <ModalConfirmDelete
        isOpen={Boolean(deletingStudentMaterialId)}
        title="Hapus Materi Siswa?"
        message="Materi ini akan dihapus dari daftar penguasaan murid ini."
        onCancel={() => setDeletingStudentMaterialId(null)}
        onConfirm={async () => {
          await onDeleteStudentMaterial(student.id, deletingStudentMaterialId);
          setDeletingStudentMaterialId(null);
        }}
      />
    </div>
  );
}