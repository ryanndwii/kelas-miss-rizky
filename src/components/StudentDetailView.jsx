import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Calendar as CalendarIcon, 
  Clock, 
  Plus, 
  Trash2, 
  Edit2, 
  ChevronLeft, 
  ChevronRight,
  Printer,
  Sparkles,
  BookOpen,
  CheckCircle2,
  BookMarked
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

const formatDuration = (totalMinutes) => {
  const mins = parseInt(totalMinutes, 10) || 0;
  const decimal = (mins / 60).toFixed(2).replace(/\.00$/, '');
  const h = Math.floor(mins / 60);
  const m = mins % 60;

  if (mins === 0) return { decimal: '0', text: '0 menit' };
  if (h === 0) return { decimal: `${decimal}`, text: `${m} menit` };
  if (m === 0) return { decimal: `${decimal}`, text: `${h} jam` };
  return { decimal: `${decimal}`, text: `${h} jam ${m} mnt` };
};

export default function StudentDetailView({ 
  student, 
  onBack, 
  onDeleteStudent,
  onAddActivity, 
  onUpdateActivity,
  onDeleteActivity, 
  onAddMaterial, 
  onUpdateMaterial, 
  onDeleteMaterial 
}) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const getTodayStr = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  // State Aktivitas
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [editingAct, setEditingAct] = useState(null);
  const [actTitle, setActTitle] = useState('');
  const [actDesc, setActDesc] = useState('');
  const [actDuration, setActDuration] = useState('60');
  const [actDateInput, setActDateInput] = useState(getTodayStr());

  // State Materi Siswa
  const [isMaterialModalOpen, setIsMaterialModalOpen] = useState(false);
  const [matTitle, setMatTitle] = useState('');
  const [matStatus, setMatStatus] = useState('Dipelajari');

  // State Konfirmasi Hapus
  const [isDeletingStudent, setIsDeletingStudent] = useState(false);
  const [deletingActId, setDeletingActId] = useState(null);
  const [deletingMatId, setDeletingMatId] = useState(null);

  if (!student) return null;

  const avatarInfo = AVATAR_MAP[student.avatar] || AVATAR_MAP.rabbit;
  const activities = student.activities || [];
  const materials = student.materials || [];

  const currentMonthYearStr = `${MONTH_NAMES[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
  
  const monthActivities = activities.filter((a) => {
    if (!a.month) return false;
    return a.month.toLowerCase().includes(MONTH_NAMES[currentDate.getMonth()].toLowerCase()) &&
           a.month.includes(String(currentDate.getFullYear()));
  });

  const totalAllMinutes = activities.reduce((acc, a) => acc + (parseInt(a.duration, 10) || 0), 0);
  const totalMonthMinutes = monthActivities.reduce((acc, a) => acc + (parseInt(a.duration, 10) || 0), 0);

  const allDur = formatDuration(totalAllMinutes);
  const monthDur = formatDuration(totalMonthMinutes);

  // Kalender
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const activeDaysMap = {};
  monthActivities.forEach((act) => {
    const dNum = parseInt(act.date, 10);
    if (!isNaN(dNum)) activeDaysMap[dNum] = (activeDaysMap[dNum] || 0) + 1;
  });

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  // Handler Aktivitas
  const handleOpenAddAct = () => {
    setEditingAct(null);
    setActTitle('');
    setActDesc('');
    setActDuration('60');
    setActDateInput(getTodayStr());
    setIsActivityModalOpen(true);
  };

  const handleOpenEditAct = (act) => {
    setEditingAct(act);
    setActTitle(act.title);
    setActDesc(act.desc || '');
    setActDuration(String(act.duration || 60));
    
    const mIdx = MONTH_NAMES.findIndex((m) => act.month && act.month.includes(m));
    if (mIdx !== -1 && act.date) {
      const yMatch = act.month.match(/\d{4}/);
      const yVal = yMatch ? yMatch[0] : new Date().getFullYear();
      setActDateInput(`${yVal}-${String(mIdx + 1).padStart(2, '0')}-${String(act.date).padStart(2, '0')}`);
    } else {
      setActDateInput(getTodayStr());
    }
    setIsActivityModalOpen(true);
  };

  const handleSaveActivity = async (e) => {
    e.preventDefault();
    if (!actTitle.trim()) return;

    const parts = actDateInput.split('-');
    const pickedDate = parts.length === 3 
      ? new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10))
      : new Date();

    const payload = {
      title: actTitle.trim(),
      desc: actDesc.trim(),
      duration: parseInt(actDuration, 10) || 60,
      day: DAY_NAMES[pickedDate.getDay()],
      date: String(pickedDate.getDate()).padStart(2, '0'),
      month: `${MONTH_NAMES[pickedDate.getMonth()]} ${pickedDate.getFullYear()}`
    };

    if (editingAct) {
      if (typeof onUpdateActivity === 'function') {
        await onUpdateActivity(editingAct.id, payload);
      }
    } else {
      await onAddActivity(student.id, payload);
    }

    setCurrentDate(new Date(pickedDate.getFullYear(), pickedDate.getMonth(), 1));
    setIsActivityModalOpen(false);
  };

  // Handler Tambah Materi Murid
  const handleSaveMaterial = async (e) => {
    e.preventDefault();
    if (!matTitle.trim()) return;

    await onAddMaterial(student.id, {
      title: matTitle.trim(),
      status: matStatus
    });

    setMatTitle('');
    setMatStatus('Dipelajari');
    setIsMaterialModalOpen(false);
  };

  return (
    <div className="space-y-8 select-none">
      {/* ================= AREA CETAK LAPORAN ================= */}
      <div className="hidden print:block font-sans text-slate-800 p-8 space-y-6">
        <div className="border-b-2 border-[#BA5BC9] pb-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-[#2E1F47] tracking-tight">KELAS MISS RIZKY</h1>
            <p className="text-xs text-gray-500 font-bold mt-0.5">Laporan Progres Belajar & Lembar Presensi Siswa</p>
          </div>
          <div className="text-right">
            <span className="text-xs font-black text-[#BA5BC9] uppercase px-3 py-1 bg-purple-50 rounded-full border border-purple-200">
              Periode: {currentMonthYearStr}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 bg-purple-50/50 p-4 rounded-2xl border border-purple-100 text-xs">
          <div>
            <span className="text-gray-400 font-bold block text-[10px] uppercase">Nama Murid</span>
            <span className="text-base font-black text-[#2E1F47]">{student.name}</span>
          </div>
          <div>
            <span className="text-gray-400 font-bold block text-[10px] uppercase">Tingkatan / Kelas</span>
            <span className="text-base font-black text-[#2E1F47]">{student.grade}</span>
          </div>
          <div>
            <span className="text-gray-400 font-bold block text-[10px] uppercase">Total Pertemuan (Bulan Ini)</span>
            <span className="text-sm font-black text-[#2E1F47]">{monthActivities.length} Sesi Pertemuan</span>
          </div>
          <div>
            <span className="text-gray-400 font-bold block text-[10px] uppercase">Total Durasi Belajar</span>
            <span className="text-sm font-black text-[#BA5BC9]">{monthDur.decimal} Jam ({monthDur.text})</span>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="font-black text-sm text-[#2E1F47] uppercase tracking-wider">Rincian Pertemuan Belajar</h3>
          <table className="w-full text-left text-xs border border-gray-200 rounded-xl overflow-hidden">
            <thead className="bg-purple-100/60 text-[#2E1F47] font-black">
              <tr>
                <th className="py-2.5 px-3 border-b">No</th>
                <th className="py-2.5 px-3 border-b">Hari, Tanggal</th>
                <th className="py-2.5 px-3 border-b">Materi / Aktivitas</th>
                <th className="py-2.5 px-3 border-b">Catatan Perkembangan</th>
                <th className="py-2.5 px-3 border-b text-right">Durasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {monthActivities.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-4 text-center text-gray-400 italic">Tidak ada catatan aktivitas di bulan ini.</td>
                </tr>
              ) : (
                monthActivities.map((act, idx) => (
                  <tr key={act.id}>
                    <td className="py-2 px-3 font-bold">{idx + 1}</td>
                    <td className="py-2 px-3 whitespace-nowrap">{act.day}, {act.date} {act.month}</td>
                    <td className="py-2 px-3 font-bold text-[#2E1F47]">{act.title}</td>
                    <td className="py-2 px-3 text-gray-600">{act.desc || '-'}</td>
                    <td className="py-2 px-3 text-right font-black text-[#BA5BC9]">{act.duration} mnt</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="space-y-2 pt-2">
          <h3 className="font-black text-sm text-[#2E1F47] uppercase tracking-wider">Status Penguasaan Modul</h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {materials.map((m) => (
              <div key={m.id} className="p-2.5 rounded-xl border border-gray-200 flex items-center justify-between">
                <span className="font-bold text-[#2E1F47]">{m.title}</span>
                <span className="font-black text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">
                  {m.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-12 grid grid-cols-2 text-center text-xs">
          <div>
            <p className="text-gray-400 font-bold mb-16">Orang Tua / Wali Murid</p>
            <p className="font-black text-[#2E1F47] border-t border-gray-300 inline-block pt-1 px-8">( ........................................ )</p>
          </div>
          <div>
            <p className="text-gray-400 font-bold mb-16">Guru Pengajar,</p>
            <p className="font-black text-[#2E1F47] border-t border-gray-300 inline-block pt-1 px-8">Miss Rizky</p>
          </div>
        </div>
      </div>

      {/* ================= AREA TAMPILAN INTERAKTIF ================= */}
      <div className="space-y-8 print:hidden">
        {/* Header Siswa */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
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
                    onClick={() => setIsDeletingStudent(true)}
                    className="p-1.5 rounded-xl text-gray-300 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer ml-1"
                    title="Hapus Murid Ini"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs font-bold text-gray-400 mt-0.5">{student.grade}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => window.print()}
              className="bg-white border border-purple-100 hover:border-[#BA5BC9] text-gray-700 px-5 py-3 rounded-2xl text-xs font-black shadow-sm flex items-center gap-2 transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4 text-[#BA5BC9]" />
              <span>Cetak Laporan</span>
            </button>

            <button
              onClick={handleOpenAddAct}
              className="bg-[#BA5BC9] hover:bg-[#AA49BA] text-white px-6 py-3 rounded-2xl text-xs font-black shadow-md shadow-purple-200 flex items-center gap-2 transition-transform hover:scale-105 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>Catat Aktivitas</span>
            </button>
          </div>
        </div>

        {/* 4 Kartu Statistik */}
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
              <span className="text-3xl font-black text-[#BA5BC9]">{monthDur.decimal}</span>
              <span className="text-xs font-bold text-gray-400">jam ({monthDur.text})</span>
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
              <span className="text-3xl font-black text-[#BA5BC9]">{allDur.decimal}</span>
              <span className="text-xs font-bold text-gray-400">jam ({allDur.text})</span>
            </div>
            <p className="text-[10px] text-gray-400 font-bold mt-1">Total {totalAllMinutes} menit belajar</p>
          </div>
        </div>

        {/* Kalender & Riwayat Belajar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Kalender Interaktif */}
          <div className="bg-white p-6 rounded-[32px] border border-purple-50 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-black text-base text-[#2E1F47]">Kalender Aktivitas</h3>
                <p className="text-xs font-bold text-[#BA5BC9]">{currentMonthYearStr}</p>
              </div>
              <div className="flex items-center gap-1">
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

              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`empty-${i}`} className="h-9" />
              ))}

              {Array.from({ length: totalDays }).map((_, i) => {
                const dayNum = i + 1;
                const hasAct = Boolean(activeDaysMap[dayNum]);
                return (
                  <div 
                    key={`d-${dayNum}`}
                    className={`h-9 flex flex-col items-center justify-center rounded-xl text-xs font-black transition-all ${
                      hasAct 
                        ? 'bg-[#BA5BC9] text-white shadow-sm shadow-purple-200' 
                        : 'text-gray-600 hover:bg-purple-50'
                    }`}
                  >
                    <span>{dayNum}</span>
                    {hasAct && <span className="w-1 h-1 rounded-full bg-white mt-0.5" />}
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

          {/* Riwayat Aktivitas */}
          <div className="lg:col-span-2 bg-white p-6 rounded-[32px] border border-purple-50 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-base text-[#2E1F47]">Riwayat Aktivitas ({currentMonthYearStr})</h3>
              <span className="text-xs font-bold text-gray-400">{monthActivities.length} sesi tercatat</span>
            </div>

            {monthActivities.length === 0 ? (
              <div className="py-12 text-center text-gray-400 space-y-2">
                <CalendarIcon className="w-10 h-10 mx-auto text-purple-200" />
                <p className="text-xs font-bold">Belum ada aktivitas di bulan {currentMonthYearStr}.</p>
                <p className="text-[11px]">Klik "Catat Aktivitas" untuk menambah sesi pembelajaran.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {monthActivities.map((act) => {
                  const dInfo = formatDuration(act.duration);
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
                              {act.duration} menit ({dInfo.decimal} jam)
                            </span>
                            <span>&bull;</span>
                            <span>{act.month}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEditAct(act)}
                          className="p-2 rounded-xl text-gray-400 hover:text-[#BA5BC9] hover:bg-purple-50 transition-colors cursor-pointer"
                          title="Edit Sesi"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeletingActId(act.id)}
                          className="p-2 rounded-xl text-gray-300 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Hapus Sesi"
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

        {/* ================= MODUL PEMBELAJARAN MURID (UKURAN BESAR & LEGA) ================= */}
        <div className="bg-white p-7 sm:p-8 rounded-[36px] border border-purple-50 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-purple-50/80">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center text-[#BA5BC9]">
                  <BookMarked className="w-5 h-5" />
                </div>
                <h3 className="font-black text-xl text-[#2E1F47] tracking-tight">Materi Pembelajaran Murid</h3>
              </div>
              <p className="text-xs font-bold text-gray-400 mt-1 pl-11.5">
                Pantau progres dan kelola tingkat penguasaan modul siswa ({materials.length} topik)
              </p>
            </div>
            <button
              onClick={() => setIsMaterialModalOpen(true)}
              className="px-6 py-3 rounded-2xl bg-[#BA5BC9] hover:bg-[#AA49BA] text-white text-xs font-black flex items-center justify-center gap-2 shadow-md shadow-purple-200 transition-transform hover:scale-105 cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>Tambah Materi Siswa</span>
            </button>
          </div>

          {materials.length === 0 ? (
            <div className="py-12 text-center text-gray-400 space-y-2">
              <BookOpen className="w-12 h-12 mx-auto text-purple-200" />
              <p className="text-sm font-bold text-gray-500">Belum ada materi pembelajaran yang ditambahkan.</p>
              <p className="text-xs">Klik tombol "Tambah Materi Siswa" di atas untuk menambahkan materi.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {materials.map((mat) => {
                const isMastered = mat.status === 'Dikuasai';
                const isReview = mat.status === 'Perlu diulang';
                const isLearning = mat.status === 'Dipelajari';

                return (
                  <div 
                    key={mat.id}
                    className="p-5 rounded-3xl bg-[#FBF9FE] border border-purple-100/70 hover:border-purple-200 hover:shadow-sm transition-all flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <span className="text-[10px] font-black uppercase tracking-wider text-purple-400">Modul Belajar</span>
                        <h4 className="font-black text-base text-[#2E1F47] leading-snug">
                          {mat.title}
                        </h4>
                      </div>
                      <button
                        onClick={() => setDeletingMatId(mat.id)}
                        className="p-2 rounded-xl text-gray-300 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                        title="Hapus Modul Siswa"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="pt-3 border-t border-purple-50/70 flex items-center justify-between gap-3">
                      <span className="text-xs font-bold text-gray-400">Status:</span>
                      <select
                        value={mat.status}
                        onChange={(e) => onUpdateMaterial(student.id, mat.id, e.target.value)}
                        className={`px-4 py-2 rounded-2xl text-xs font-black border-none outline-none cursor-pointer transition-all ${
                          isMastered 
                            ? 'bg-emerald-100 text-emerald-800' 
                            : isReview 
                              ? 'bg-amber-100 text-amber-800' 
                              : isLearning
                                ? 'bg-purple-100 text-[#BA5BC9]'
                                : 'bg-gray-200 text-gray-700'
                        }`}
                      >
                        <option value="Dipelajari">Dipelajari</option>
                        <option value="Dikuasai">Dikuasai</option>
                        <option value="Perlu diulang">Perlu diulang</option>
                        <option value="Belum dipelajari">Belum dipelajari</option>
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ================= MODAL TAMBAH & EDIT AKTIVITAS ================= */}
      {isActivityModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[32px] p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-200">
            <h4 className="text-xl font-black text-[#2E1F47] mb-2 text-center">
              {editingAct ? 'Edit Sesi Belajar' : 'Catat Aktivitas Belajar'}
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
                  value={actDateInput}
                  onChange={(e) => setActDateInput(e.target.value)}
                  className="w-full bg-[#F6F4FB] rounded-2xl px-5 py-3 text-sm font-bold text-[#2E1F47] outline-none focus:ring-2 focus:ring-[#BA5BC9] cursor-pointer"
                />
                <span className="text-[11px] font-bold text-purple-600 mt-1 block">
                  * Bebas memilih tanggal kemarin atau bulan lalu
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
                  {editingAct ? 'Simpan Perubahan' : 'Simpan Sesi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL TAMBAH MATERI SISWA ================= */}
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
                  value={matTitle}
                  onChange={(e) => setMatTitle(e.target.value)}
                  placeholder="Contoh: Menghafal Surat Al-Fatihah"
                  className="w-full bg-[#F6F4FB] rounded-2xl px-5 py-3 text-sm font-bold text-[#2E1F47] outline-none focus:ring-2 focus:ring-[#BA5BC9]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                  Status Awal
                </label>
                <select
                  value={matStatus}
                  onChange={(e) => setMatStatus(e.target.value)}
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

      {/* ================= MODAL KONFIRMASI HAPUS ================= */}
      {/* Hapus Murid */}
      <ModalConfirmDelete
        isOpen={isDeletingStudent}
        title="Hapus Murid Ini?"
        message={`Data murid "${student.name}" beserta seluruh riwayat aktivitas dan materinya akan dihapus permanen.`}
        onCancel={() => setIsDeletingStudent(false)}
        onConfirm={async () => {
          if (typeof onDeleteStudent === 'function') {
            await onDeleteStudent(student.id);
          }
          setIsDeletingStudent(false);
          onBack();
        }}
      />

      {/* Hapus Aktivitas */}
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

      {/* Hapus Materi Siswa */}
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