import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  Plus, 
  Trash2, 
  Edit2, 
  Edit3, 
  CheckCircle2, 
  ChevronLeft, 
  ChevronRight,
  Printer,
  Sparkles,
  Award
} from 'lucide-react';
import ModalConfirmDelete from './ModalConfirmDelete';

const AVATAR_MAP = {
  rabbit: { bg: 'bg-[#FCE1EB]', border: 'border-[#F472B6]', icon: '🐰' },
  bear: { bg: 'bg-[#FEF6C7]', border: 'border-[#F59E0B]', icon: '🐻' },
  cat: { bg: 'bg-[#E1DCFA]', border: 'border-[#9A87EE]', icon: '🐱' },
  panda: { bg: 'bg-[#D5EDFA]', border: 'border-[#38BDF8]', icon: '🐼' },
  fox: { bg: 'bg-[#FFE2D1]', border: 'border-[#FB923C]', icon: '🦊' }
};

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

// Helper perhitungan jam desimal & rincian jam menit akurat
const formatDurationDisplay = (totalMinutes) => {
  const mins = parseInt(totalMinutes, 10) || 0;
  const decimalHours = (mins / 60).toFixed(2).replace(/\.00$/, '');
  const h = Math.floor(mins / 60);
  const m = mins % 60;

  if (mins === 0) return { decimal: '0', text: '0 menit' };
  if (h === 0) return { decimal: `${decimalHours}`, text: `${m} menit` };
  if (m === 0) return { decimal: `${decimalHours}`, text: `${h} jam` };
  return { decimal: `${decimalHours}`, text: `${h} jam ${m} mnt` };
};

export default function StudentDetailView({ 
  student, 
  onBack, 
  onUpdateStudent,
  onAddActivity, 
  onUpdateActivity,
  onDeleteActivity, 
  onAddMaterial, 
  onUpdateMaterial, 
  onDeleteMaterial 
}) {
  const [currentDate, setCurrentDate] = useState(new Date());

  // Input tanggal fleksibel (default hari ini: YYYY-MM-DD)
  const getTodayInputStr = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  // State Modal Tambah & Edit Aktivitas
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [editingActivityObj, setEditingActivityObj] = useState(null);
  const [actTitle, setActTitle] = useState('');
  const [actDesc, setActDesc] = useState('');
  const [actDuration, setActDuration] = useState('60');
  const [selectedCustomDate, setSelectedCustomDate] = useState(getTodayInputStr());

  // State Modal Edit Profil Murid
  const [isEditStudentModalOpen, setIsEditStudentModalOpen] = useState(false);
  const [editStudentName, setEditStudentName] = useState(student?.name || '');
  const [editStudentGrade, setEditStudentGrade] = useState(student?.grade || '');
  const [editStudentAvatar, setEditStudentAvatar] = useState(student?.avatar || 'rabbit');
  const [editStudentStatus, setEditStudentStatus] = useState(student?.status || 'Aktif');

  // State Modal Tambah Materi Khusus Siswa
  const [isMaterialModalOpen, setIsMaterialModalOpen] = useState(false);
  const [newMatTitle, setNewMatTitle] = useState('');
  const [newMatStatus, setNewMatStatus] = useState('Dipelajari');

  // State Konfirmasi Hapus
  const [deletingActId, setDeletingActId] = useState(null);
  const [deletingMatId, setDeletingMatId] = useState(null);

  if (!student) return null;

  const avatarInfo = AVATAR_MAP[student.avatar] || AVATAR_MAP.rabbit;
  const activities = student.activities || [];
  const materials = student.materials || [];

  // Hitung durasi akumulasi
  const totalAllMinutes = activities.reduce((acc, a) => acc + (parseInt(a.duration, 10) || 0), 0);
  const currentMonthYearStr = `${MONTH_NAMES[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
  
  const monthActivities = activities.filter((a) => {
    if (!a.month) return false;
    return a.month.toLowerCase().includes(MONTH_NAMES[currentDate.getMonth()].toLowerCase()) &&
           a.month.includes(String(currentDate.getFullYear()));
  });

  const totalMonthMinutes = monthActivities.reduce((acc, a) => acc + (parseInt(a.duration, 10) || 0), 0);

  const allDisplay = formatDurationDisplay(totalAllMinutes);
  const monthDisplay = formatDurationDisplay(totalMonthMinutes);

  // Navigasi Kalender
  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  // Logika Render Kalender
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const activeDaysMap = {};
  monthActivities.forEach((act) => {
    const dayNum = parseInt(act.date, 10);
    if (!isNaN(dayNum)) {
      activeDaysMap[dayNum] = (activeDaysMap[dayNum] || 0) + 1;
    }
  });

  // Buka Modal Tambah Aktivitas
  const handleOpenAddActivity = () => {
    setEditingActivityObj(null);
    setActTitle('');
    setActDesc('');
    setActDuration('60');
    setSelectedCustomDate(getTodayInputStr());
    setIsActivityModalOpen(true);
  };

  // Buka Modal Edit Aktivitas
  const handleOpenEditActivity = (act) => {
    setEditingActivityObj(act);
    setActTitle(act.title);
    setActDesc(act.desc || '');
    setActDuration(String(act.duration || 60));
    
    // Konversi tanggal yang ada ke format input date (jika memungkinkan)
    const monthIndex = MONTH_NAMES.findIndex((m) => act.month && act.month.includes(m));
    if (monthIndex !== -1 && act.date) {
      const yearMatch = act.month.match(/\d{4}/);
      const actYear = yearMatch ? yearMatch[0] : new Date().getFullYear();
      const padDate = String(act.date).padStart(2, '0');
      const padMonth = String(monthIndex + 1).padStart(2, '0');
      setSelectedCustomDate(`${actYear}-${padMonth}-${padDate}`);
    } else {
      setSelectedCustomDate(getTodayInputStr());
    }

    setIsActivityModalOpen(true);
  };

  // Simpan Aktivitas (Tambah Baru atau Update)
  const handleSaveActivity = async (e) => {
    e.preventDefault();
    if (!actTitle.trim()) return;

    const pickedDate = new Date(selectedCustomDate);
    const dayStr = DAY_NAMES[pickedDate.getDay()];
    const dateNumStr = String(pickedDate.getDate()).padStart(2, '0');
    const monthYearStr = `${MONTH_NAMES[pickedDate.getMonth()]} ${pickedDate.getFullYear()}`;

    const payload = {
      title: actTitle.trim(),
      desc: actDesc.trim(),
      duration: parseInt(actDuration, 10) || 60,
      day: dayStr,
      date: dateNumStr,
      month: monthYearStr
    };

    if (editingActivityObj) {
      if (typeof onUpdateActivity === 'function') {
        await onUpdateActivity(editingActivityObj.id, payload);
      }
    } else {
      await onAddActivity(student.id, payload);
    }

    setCurrentDate(new Date(pickedDate.getFullYear(), pickedDate.getMonth(), 1));
    setIsActivityModalOpen(false);
  };

  // Simpan Edit Profil Murid
  const handleSaveStudentProfile = async (e) => {
    e.preventDefault();
    if (!editStudentName.trim()) return;

    if (typeof onUpdateStudent === 'function') {
      await onUpdateStudent(student.id, {
        name: editStudentName.trim(),
        grade: editStudentGrade.trim(),
        avatar: editStudentAvatar,
        status: editStudentStatus
      });
    }
    setIsEditStudentModalOpen(false);
  };

  // Simpan Materi Siswa
  const handleSaveMaterial = async (e) => {
    e.preventDefault();
    if (!newMatTitle.trim()) return;

    await onAddMaterial(student.id, {
      title: newMatTitle.trim(),
      status: newMatStatus
    });

    setNewMatTitle('');
    setNewMatStatus('Dipelajari');
    setIsMaterialModalOpen(false);
  };

  // Cetak Riwayat Belajar Siswa
  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="space-y-8 select-none print:m-0 print:p-0">
      {/* Header Siswa */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="w-12 h-12 rounded-2xl bg-white border border-purple-100 flex items-center justify-center text-gray-600 hover:text-[#BA5BC9] hover:border-[#BA5BC9] shadow-sm transition-all cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className={`w-14 h-14 rounded-2xl ${avatarInfo.bg} border-2 ${avatarInfo.border} flex items-center justify-center text-2xl shadow-sm`}>
              {avatarInfo.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-[#2E1F47] tracking-tight">{student.name}</h1>
                <span className={`px-3 py-0.5 rounded-full text-[11px] font-black ${
                  student.status === 'Aktif' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'
                }`}>
                  {student.status || 'Aktif'}
                </span>
                <button
                  onClick={() => {
                    setEditStudentName(student.name);
                    setEditStudentGrade(student.grade);
                    setEditStudentAvatar(student.avatar || 'rabbit');
                    setEditStudentStatus(student.status || 'Aktif');
                    setIsEditStudentModalOpen(true);
                  }}
                  className="p-1 rounded-lg text-gray-400 hover:text-[#BA5BC9] hover:bg-purple-50 transition-colors cursor-pointer"
                  title="Edit Data Siswa"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs font-bold text-gray-400 mt-0.5">{student.grade}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePrintReport}
            className="bg-white border border-purple-100 hover:border-[#BA5BC9] text-gray-700 px-5 py-3 rounded-2xl text-xs font-black shadow-sm flex items-center gap-2 transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#BA5BC9]" />
            <span>Cetak Laporan</span>
          </button>

          <button
            onClick={handleOpenAddActivity}
            className="bg-[#BA5BC9] hover:bg-[#AA49BA] text-white px-6 py-3 rounded-2xl text-xs font-black shadow-md shadow-purple-200 flex items-center gap-2 transition-transform hover:scale-105 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Catat Aktivitas</span>
          </button>
        </div>
      </div>

      {/* Kartu Ringkasan Jam & Sesi */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-[28px] border border-purple-50 shadow-sm">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Total Sesi Bulan Ini</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-[#2E1F47]">{monthActivities.length}</span>
            <span className="text-xs font-bold text-gray-400">sesi</span>
          </div>
          <p className="text-[10px] text-gray-400 font-bold mt-1">Periode: {currentMonthYearStr}</p>
        </div>

        <div className="bg-white p-5 rounded-[28px] border border-purple-50 shadow-sm">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Durasi Bulan Ini</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-[#BA5BC9]">{monthDisplay.decimal}</span>
            <span className="text-xs font-bold text-gray-400">jam ({monthDisplay.text})</span>
          </div>
          <p className="text-[10px] text-gray-400 font-bold mt-1">Total {totalMonthMinutes} menit belajar</p>
        </div>

        <div className="bg-white p-5 rounded-[28px] border border-purple-50 shadow-sm">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Total Seluruh Sesi</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-[#2E1F47]">{activities.length}</span>
            <span className="text-xs font-bold text-gray-400">sesi</span>
          </div>
          <p className="text-[10px] text-gray-400 font-bold mt-1">Akumulasi seluruh waktu</p>
        </div>

        <div className="bg-white p-5 rounded-[28px] border border-purple-50 shadow-sm">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Total Jam Belajar</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-[#BA5BC9]">{allDisplay.decimal}</span>
            <span className="text-xs font-bold text-gray-400">jam ({allDisplay.text})</span>
          </div>
          <p className="text-[10px] text-gray-400 font-bold mt-1">Total {totalAllMinutes} menit belajar</p>
        </div>
      </div>

      {/* Grid Kalender & Riwayat Belajar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Kalender Aktivitas Interaktif */}
        <div className="bg-white p-6 rounded-[32px] border border-purple-50 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-black text-base text-[#2E1F47]">Kalender Aktivitas</h3>
              <p className="text-xs font-bold text-[#BA5BC9]">{currentMonthYearStr}</p>
            </div>
            <div className="flex items-center gap-1 print:hidden">
              <button
                onClick={prevMonth}
                className="w-8 h-8 rounded-full bg-purple-50 hover:bg-[#BA5BC9] text-[#BA5BC9] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                title="Bulan Sebelumnya"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={nextMonth}
                className="w-8 h-8 rounded-full bg-purple-50 hover:bg-[#BA5BC9] text-[#BA5BC9] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                title="Bulan Berikutnya"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {DAY_NAMES.map((d) => (
              <span key={d} className="text-[10px] font-black text-gray-400 py-1">{d}</span>
            ))}

            {Array.from({ length: firstDayIndex }).map((_, i) => (
              <div key={`empty-${i}`} className="h-9" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
              const dayNum = i + 1;
              const hasActivity = Boolean(activeDaysMap[dayNum]);
              return (
                <div 
                  key={`day-${dayNum}`}
                  className={`h-9 flex flex-col items-center justify-center rounded-xl text-xs font-black transition-all ${
                    hasActivity 
                      ? 'bg-[#BA5BC9] text-white shadow-sm shadow-purple-200 font-black' 
                      : 'text-gray-600 hover:bg-purple-50'
                  }`}
                >
                  <span>{dayNum}</span>
                  {hasActivity && <span className="w-1 h-1 rounded-full bg-white mt-0.5" />}
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] font-bold text-gray-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#BA5BC9]" /> Ada Sesi Belajar
            </span>
            <span>{monthActivities.length} pertemuan</span>
          </div>
        </div>

        {/* Daftar Riwayat Sesi Belajar */}
        <div className="lg:col-span-2 bg-white p-6 rounded-[32px] border border-purple-50 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-base text-[#2E1F47]">Riwayat Aktivitas ({currentMonthYearStr})</h3>
            <span className="text-xs font-bold text-gray-400">{monthActivities.length} sesi tercatat</span>
          </div>

          {monthActivities.length === 0 ? (
            <div className="py-12 text-center text-gray-400 space-y-2">
              <Calendar className="w-10 h-10 mx-auto text-purple-200" />
              <p className="text-xs font-bold">Belum ada aktivitas di bulan {currentMonthYearStr}.</p>
              <p className="text-[11px]">Gunakan tombol "Catat Aktivitas" untuk menambah sesi belajar.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {monthActivities.map((act) => {
                const durInfo = formatDurationDisplay(act.duration);
                return (
                  <div
                    key={act.id}
                    className="p-4 rounded-2xl bg-[#FBF9FE] border border-purple-50 flex items-start justify-between gap-3 hover:bg-purple-50/40 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-white border border-purple-100 flex flex-col items-center justify-center shrink-0 shadow-xs">
                        <span className="text-[10px] font-black text-[#BA5BC9] uppercase leading-none">{act.day || 'SESI'}</span>
                        <span className="text-base font-black text-[#2E1F47] leading-none mt-1">{act.date || '•'}</span>
                      </div>
                      <div>
                        <h4 className="font-black text-sm text-[#2E1F47]">{act.title}</h4>
                        {act.desc && <p className="text-xs text-gray-500 font-medium mt-0.5">{act.desc}</p>}
                        <div className="flex items-center gap-3 mt-2 text-[11px] font-bold text-gray-400">
                          <span className="flex items-center gap-1 text-[#BA5BC9]">
                            <Clock className="w-3.5 h-3.5" />
                            {act.duration} menit ({durInfo.decimal} jam)
                          </span>
                          <span>&bull;</span>
                          <span>{act.month}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 print:hidden">
                      <button
                        onClick={() => handleOpenEditActivity(act)}
                        className="p-2 rounded-xl text-gray-400 hover:text-[#BA5BC9] hover:bg-purple-50 transition-colors cursor-pointer"
                        title="Edit Sesi"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeletingActId(act.id)}
                        className="p-2 rounded-xl text-gray-300 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Hapus Catatan Sesi"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Progres Penguasaan Materi Siswa */}
      <div className="bg-white p-6 rounded-[32px] border border-purple-50 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-black text-base text-[#2E1F47]">Materi Pembelajaran Murid</h3>
            <p className="text-xs font-bold text-gray-400">Pantau dan ubah status penguasaan materi</p>
          </div>
          <button
            onClick={() => setIsMaterialModalOpen(true)}
            className="px-4 py-2 rounded-xl border border-[#BA5BC9] text-[#BA5BC9] hover:bg-purple-50 text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer print:hidden"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>Tambah Materi Siswa</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {materials.map((mat) => {
            const isMastered = mat.status === 'Dikuasai';
            const isReview = mat.status === 'Perlu diulang';
            return (
              <div 
                key={mat.id}
                className="p-4 rounded-2xl bg-[#FBF9FE] border border-purple-50 flex items-center justify-between gap-2"
              >
                <div className="truncate">
                  <h5 className="font-black text-xs text-[#2E1F47] truncate">{mat.title}</h5>
                  <select
                    value={mat.status}
                    onChange={(e) => onUpdateMaterial(student.id, mat.id, e.target.value)}
                    className={`mt-1.5 px-2.5 py-1 rounded-full text-[10px] font-black border-none outline-none cursor-pointer ${
                      isMastered 
                        ? 'bg-emerald-100 text-emerald-700' 
                        : isReview 
                          ? 'bg-amber-100 text-amber-700' 
                          : 'bg-purple-100 text-[#BA5BC9]'
                    }`}
                  >
                    <option value="Dipelajari">Dipelajari</option>
                    <option value="Dikuasai">Dikuasai</option>
                    <option value="Perlu diulang">Perlu diulang</option>
                    <option value="Belum dipelajari">Belum dipelajari</option>
                  </select>
                </div>

                <button
                  onClick={() => setDeletingMatId(mat.id)}
                  className="p-1.5 rounded-lg text-gray-300 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer print:hidden"
                  title="Hapus Materi Siswa"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal Input & Edit Sesi Belajar */}
      {isActivityModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[32px] p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-200">
            <h4 className="text-xl font-black text-[#2E1F47] mb-2 text-center">
              {editingActivityObj ? 'Edit Sesi Belajar' : 'Catat Aktivitas Belajar'}
            </h4>
            <p className="text-xs text-gray-400 font-bold text-center mb-6">Pilih tanggal dan durasi sesi pembelajaran</p>

            <form onSubmit={handleSaveActivity} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                  Tanggal Pertemuan
                </label>
                <input
                  type="date"
                  required
                  value={selectedCustomDate}
                  onChange={(e) => setSelectedCustomDate(e.target.value)}
                  className="w-full bg-[#F6F4FB] rounded-2xl px-5 py-3 text-sm font-bold text-[#2E1F47] outline-none focus:ring-2 focus:ring-[#BA5BC9] cursor-pointer"
                />
                <span className="text-[11px] font-bold text-purple-600 mt-1 block">
                  * Bisa memilih tanggal kemarin atau bulan lalu
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                  Materi / Topik Pembelajaran
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={actTitle}
                  onChange={(e) => setActTitle(e.target.value)}
                  placeholder="Contoh: Belajar Berhitung & Menulis Angka"
                  className="w-full bg-[#F6F4FB] rounded-2xl px-5 py-3 text-sm font-bold text-[#2E1F47] outline-none focus:ring-2 focus:ring-[#BA5BC9]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                  Catatan Kemajuan / Keterangan (Opsional)
                </label>
                <textarea
                  rows="2"
                  value={actDesc}
                  onChange={(e) => setActDesc(e.target.value)}
                  placeholder="Contoh: Sudah lancar angka 1-10, masih ragu di angka 12"
                  className="w-full bg-[#F6F4FB] rounded-2xl px-5 py-3 text-sm font-bold text-[#2E1F47] outline-none focus:ring-2 focus:ring-[#BA5BC9] resize-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                  Durasi Sesi
                </label>
                <div className="grid grid-cols-4 gap-2 mb-2">
                  {[15, 30, 45, 60, 75, 90, 120].map((mins) => (
                    <button
                      type="button"
                      key={mins}
                      onClick={() => setActDuration(String(mins))}
                      className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                        actDuration === String(mins)
                          ? 'bg-[#BA5BC9] text-white shadow-xs'
                          : 'bg-[#F6F4FB] text-gray-600 hover:bg-purple-100'
                      }`}
                    >
                      {mins} mnt
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max="600"
                    required
                    value={actDuration}
                    onChange={(e) => setActDuration(e.target.value)}
                    placeholder="Durasi menit lain"
                    className="w-full bg-[#F6F4FB] rounded-2xl px-5 py-2.5 text-sm font-bold text-[#2E1F47] outline-none focus:ring-2 focus:ring-[#BA5BC9]"
                  />
                  <span className="text-xs font-black text-gray-500 whitespace-nowrap">
                    = {(parseInt(actDuration || 0, 10) / 60).toFixed(2)} Jam
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsActivityModalOpen(false)}
                  className="px-6 py-2.5 rounded-full text-xs font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 rounded-full text-xs font-black text-white bg-[#BA5BC9] hover:bg-[#AA49BA] shadow-md shadow-purple-200 cursor-pointer"
                >
                  {editingActivityObj ? 'Simpan Perubahan' : 'Simpan Sesi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Edit Profil Murid */}
      {isEditStudentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[32px] p-8 max-w-sm w-full shadow-2xl animate-in fade-in zoom-in duration-200">
            <h4 className="text-xl font-black text-[#2E1F47] mb-4 text-center">Edit Data Murid</h4>
            <form onSubmit={handleSaveStudentProfile} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                  Nama Murid
                </label>
                <input
                  type="text"
                  required
                  value={editStudentName}
                  onChange={(e) => setEditStudentName(e.target.value)}
                  className="w-full bg-[#F6F4FB] rounded-2xl px-5 py-3 text-sm font-bold text-[#2E1F47] outline-none focus:ring-2 focus:ring-[#BA5BC9]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                  Kelas / Tingkatan
                </label>
                <input
                  type="text"
                  required
                  value={editStudentGrade}
                  onChange={(e) => setEditStudentGrade(e.target.value)}
                  className="w-full bg-[#F6F4FB] rounded-2xl px-5 py-3 text-sm font-bold text-[#2E1F47] outline-none focus:ring-2 focus:ring-[#BA5BC9]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                  Pilih Avatar
                </label>
                <div className="flex items-center justify-between gap-1">
                  {Object.entries(AVATAR_MAP).map(([key, val]) => (
                    <button
                      type="button"
                      key={key}
                      onClick={() => setEditStudentAvatar(key)}
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl transition-all cursor-pointer ${
                        editStudentAvatar === key 
                          ? `${val.bg} border-2 ${val.border} scale-110 shadow-sm` 
                          : 'bg-gray-50 opacity-60 hover:opacity-100'
                      }`}
                    >
                      {val.icon}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                  Status
                </label>
                <select
                  value={editStudentStatus}
                  onChange={(e) => setEditStudentStatus(e.target.value)}
                  className="w-full bg-[#F6F4FB] rounded-2xl px-5 py-3 text-sm font-bold text-[#2E1F47] outline-none focus:ring-2 focus:ring-[#BA5BC9]"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Nonaktif">Nonaktif</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditStudentModalOpen(false)}
                  className="px-5 py-2.5 rounded-full text-xs font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full text-xs font-black text-white bg-[#BA5BC9] hover:bg-[#AA49BA] shadow-md shadow-purple-200 cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tambah Materi Murid */}
      {isMaterialModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[32px] p-8 max-w-sm w-full shadow-2xl animate-in fade-in zoom-in duration-200">
            <h4 className="text-xl font-black text-[#2E1F47] mb-4 text-center">Tambah Materi Murid</h4>
            <form onSubmit={handleSaveMaterial} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                  Judul Materi
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={newMatTitle}
                  onChange={(e) => setNewMatTitle(e.target.value)}
                  placeholder="Contoh: Menghafal Surat Al-Fatihah"
                  className="w-full bg-[#F6F4FB] rounded-2xl px-5 py-3 text-sm font-bold text-[#2E1F47] outline-none focus:ring-2 focus:ring-[#BA5BC9]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                  Status Awal
                </label>
                <select
                  value={newMatStatus}
                  onChange={(e) => setNewMatStatus(e.target.value)}
                  className="w-full bg-[#F6F4FB] rounded-2xl px-5 py-3 text-sm font-bold text-[#2E1F47] outline-none focus:ring-2 focus:ring-[#BA5BC9]"
                >
                  <option value="Dipelajari">Dipelajari</option>
                  <option value="Dikuasai">Dikuasai</option>
                  <option value="Perlu diulang">Perlu diulang</option>
                  <option value="Belum dipelajari">Belum dipelajari</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsMaterialModalOpen(false)}
                  className="px-5 py-2.5 rounded-full text-xs font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full text-xs font-black text-white bg-[#BA5BC9] hover:bg-[#AA49BA] shadow-md shadow-purple-200 cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Hapus Aktivitas */}
      <ModalConfirmDelete
        isOpen={Boolean(deletingActId)}
        title="Hapus Catatan Sesi?"
        message="Catatan sesi belajar ini akan dihapus permanen dari kalender dan perhitungan jam."
        onCancel={() => setDeletingActId(null)}
        onConfirm={async () => {
          await onDeleteActivity(deletingActId);
          setDeletingActId(null);
        }}
      />

      {/* Modal Hapus Materi Siswa */}
      <ModalConfirmDelete
        isOpen={Boolean(deletingMatId)}
        title="Hapus Materi Siswa?"
        message="Materi ini akan dihapus dari daftar pembelajaran siswa."
        onCancel={() => setDeletingMatId(null)}
        onConfirm={async () => {
          await onDeleteMaterial(student.id, deletingMatId);
          setDeletingMatId(null);
        }}
      />
    </div>
  );
}