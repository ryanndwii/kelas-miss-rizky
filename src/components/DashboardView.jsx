import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import AvatarIcon from './AvatarIcon';

const CARD_HEADER_STYLES = [
  'bg-[#FCE1EB]',
  'bg-[#DFD6FA]',
  'bg-[#E1DCFA]',
  'bg-[#FEE7C8]',
  'bg-[#D5EDFA]',
  'bg-[#FEF6C7]',
  'bg-[#FCE1EB]'
];

// Daftar kata untuk animasi muncul bertahap per kata
const TITLE_WORDS = ['Halo,', 'Miss', 'Rizky'];
const SUBTITLE_WORDS = ['Semangat', 'mengajar', 'hari', 'ini!', '🌸'];

export default function DashboardView({ 
  students, 
  stats, 
  onSelectStudent, 
  onOpenAddStudent 
}) {
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [search, setSearch] = useState('');

  // Switcher scope per card
  const [sessionScope, setSessionScope] = useState('month');
  const [durationScope, setDurationScope] = useState('month');
  const [durationUnit, setDurationUnit] = useState('jam');

  // Step animasi kata: 0 (kosong) -> bertahap muncul -> reset tiap 4 detik
  const [animStep, setAnimStep] = useState(0);

  useEffect(() => {
    let timeoutIds = [];

    const runWordAnimation = () => {
      setAnimStep(0); // Reset kosong sejenak

      // Munculkan baris atas kata per kata: "Halo," (1) -> "Miss" (2) -> "Rizky" (3)
      timeoutIds.push(setTimeout(() => setAnimStep(1), 150));
      timeoutIds.push(setTimeout(() => setAnimStep(2), 350));
      timeoutIds.push(setTimeout(() => setAnimStep(3), 550));

      // Lanjut baris bawah kata per kata: "Semangat" (4) -> "mengajar" (5) -> "hari" (6) -> "ini!" (7) -> "🌸" (8)
      timeoutIds.push(setTimeout(() => setAnimStep(4), 850));
      timeoutIds.push(setTimeout(() => setAnimStep(5), 1050));
      timeoutIds.push(setTimeout(() => setAnimStep(6), 1250));
      timeoutIds.push(setTimeout(() => setAnimStep(7), 1450));
      timeoutIds.push(setTimeout(() => setAnimStep(8), 1650));
    };

    // Jalankan pertama kali
    runWordAnimation();

    // Loop interval setiap 4 detik (4000ms)
    const loopInterval = setInterval(() => {
      runWordAnimation();
    }, 4000);

    return () => {
      clearInterval(loopInterval);
      timeoutIds.forEach(clearTimeout);
    };
  }, []);

  const totalStudents = stats?.totalStudents ?? students.length;
  const activeStudents = stats?.activeStudents ?? students.filter((s) => s.status === 'Aktif').length;

  const displaySessions = sessionScope === 'month'
    ? (stats?.monthSessions ?? 0)
    : (stats?.allSessions ?? 0);

  const rawMinutes = durationScope === 'month'
    ? (stats?.monthMinutes ?? 0)
    : (stats?.allMinutes ?? 0);

  const displayHours = Math.round(rawMinutes / 60);

  const filteredStudents = students.filter((s) => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'Semua' ? true : s.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-7 relative select-none">
      {/* Baris Judul & Tombol Tambah Murid */}
      <div className="flex items-center justify-between relative pt-2">
        <div className="min-h-[82px] flex flex-col justify-center">
          {/* Baris Atas: Halo, Miss Rizky (Muncul per Kata) */}
          <h1 className="text-[36px] sm:text-[40px] font-black text-[#2E1F47] tracking-tight leading-none flex items-center gap-2">
            {TITLE_WORDS.map((word, idx) => (
              <span
                key={idx}
                className={`inline-block transition-all duration-300 transform ${
                  animStep >= idx + 1
                    ? 'opacity-100 translate-y-0 scale-100'
                    : 'opacity-0 translate-y-2 scale-90'
                }`}
              >
                {word}
              </span>
            ))}
          </h1>

          {/* Baris Bawah: Semangat mengajar hari ini! 🌸 (Muncul per Kata) */}
          <p className="text-gray-400 font-bold text-sm mt-2 flex items-center gap-1.5 min-h-[20px]">
            {SUBTITLE_WORDS.map((word, idx) => (
              <span
                key={idx}
                className={`inline-block transition-all duration-300 transform ${
                  animStep >= 4 + idx
                    ? 'opacity-100 translate-y-0 scale-100'
                    : 'opacity-0 translate-y-1.5 scale-90'
                }`}
              >
                {word}
              </span>
            ))}
          </p>
        </div>

        {/* Tombol Tambah Murid */}
        <div className="relative">
          <div className="absolute -top-6 -left-6 w-24 h-14 bg-white/70 rounded-full blur-[1px] pointer-events-none -z-0"></div>
          <div className="absolute -top-10 left-3 w-16 h-16 bg-white/70 rounded-full blur-[1px] pointer-events-none -z-0"></div>

          <button
            onClick={onOpenAddStudent}
            className="relative z-10 flex items-center gap-2 bg-[#BA5BC9] hover:bg-[#AA49BA] text-white px-7 py-3.5 rounded-full font-black text-sm shadow-[0_6px_20px_rgba(186,91,201,0.38)] transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Tambah murid</span>
          </button>
        </div>
      </div>

      {/* 4 Card Atas Statistik */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Total Murid */}
        <div
          onClick={() => setFilterStatus('Semua')}
          title="Klik untuk tampilkan semua"
          className={`cursor-pointer p-6 rounded-[28px] bg-[#FCE1EB] flex items-center justify-between transition-all duration-300 transform hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(252,225,235,0.7)] ${
            filterStatus === 'Semua' ? 'ring-2 ring-[#F472B6]' : ''
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.04)] shrink-0">
              <svg className="w-6 h-6 text-[#F472B6] fill-current" viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </div>
            <div>
              <div className="text-3xl font-black text-[#2E1F47] leading-none">{totalStudents}</div>
              <div className="text-xs font-bold text-gray-500 mt-1">Total murid</div>
            </div>
          </div>
        </div>

        {/* Card 2: Murid Aktif */}
        <div
          onClick={() => setFilterStatus('Aktif')}
          title="Klik untuk memfilter murid aktif"
          className={`cursor-pointer p-6 rounded-[28px] bg-[#FEF6C7] flex items-center justify-between transition-all duration-300 transform hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(254,246,199,0.7)] ${
            filterStatus === 'Aktif' ? 'ring-2 ring-[#FBBF24]' : ''
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.04)] shrink-0">
              <svg className="w-6 h-6 text-[#FBBF24] fill-current" viewBox="0 0 24 24">
                <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
              </svg>
            </div>
            <div>
              <div className="text-3xl font-black text-[#2E1F47] leading-none">{activeStudents}</div>
              <div className="text-xs font-bold text-gray-500 mt-1">Murid aktif</div>
            </div>
          </div>
        </div>

        {/* Card 3: Pertemuan dengan Tombol Switcher Bulan Ini / Semua */}
        <div className="p-5 rounded-[28px] bg-[#E1DCFA] flex flex-col justify-between transition-all duration-300 hover:shadow-[0_8px_20px_rgba(225,220,250,0.7)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-xs shrink-0">
                <svg className="w-5 h-5 text-[#9A87EE] fill-current" viewBox="0 0 24 24">
                  <circle cx="12" cy="7" r="3.5" />
                  <circle cx="12" cy="17" r="3.5" />
                  <circle cx="7" cy="12" r="3.5" />
                  <circle cx="18" cy="12" r="3.5" />
                  <circle cx="12" cy="12" r="3" fill="#FFC936" />
                </svg>
              </div>
              <div>
                <div className="text-2xl font-black text-[#2E1F47] leading-none">{displaySessions}</div>
                <div className="text-[11px] font-bold text-gray-500 mt-0.5">Pertemuan</div>
              </div>
            </div>

            <div className="bg-white/80 p-0.5 rounded-full flex items-center shadow-xs border border-purple-100">
              <button
                type="button"
                onClick={() => setSessionScope('month')}
                className={`px-2.5 py-1 rounded-full text-[10px] font-black transition-all cursor-pointer ${
                  sessionScope === 'month' ? 'bg-[#BA5BC9] text-white shadow-xs' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                Bulan ini
              </button>
              <button
                type="button"
                onClick={() => setSessionScope('all')}
                className={`px-2.5 py-1 rounded-full text-[10px] font-black transition-all cursor-pointer ${
                  sessionScope === 'all' ? 'bg-[#BA5BC9] text-white shadow-xs' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                Semua
              </button>
            </div>
          </div>
        </div>

        {/* Card 4: Durasi dengan Tombol Switcher Bulan Ini / Semua */}
        <div className="p-5 rounded-[28px] bg-[#D5EDFA] flex flex-col justify-between transition-all duration-300 hover:shadow-[0_8px_20px_rgba(213,237,250,0.7)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div 
                onClick={() => setDurationUnit(prev => prev === 'jam' ? 'menit' : 'jam')}
                className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-xs shrink-0 cursor-pointer hover:scale-105 transition-transform"
                title="Klik untuk ubah format Jam / Menit"
              >
                <svg className="w-5 h-5 text-[#68BEEF] fill-current" viewBox="0 0 24 24">
                  <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z" />
                </svg>
              </div>
              <div>
                <div className="text-2xl font-black text-[#2E1F47] leading-none">
                  {durationUnit === 'jam' ? `${displayHours} jam` : `${rawMinutes} mnt`}
                </div>
                <div className="text-[11px] font-bold text-gray-500 mt-0.5">Durasi</div>
              </div>
            </div>

            <div className="bg-white/80 p-0.5 rounded-full flex items-center shadow-xs border border-blue-100">
              <button
                type="button"
                onClick={() => setDurationScope('month')}
                className={`px-2.5 py-1 rounded-full text-[10px] font-black transition-all cursor-pointer ${
                  durationScope === 'month' ? 'bg-[#0288D1] text-white shadow-xs' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                Bulan ini
              </button>
              <button
                type="button"
                onClick={() => setDurationScope('all')}
                className={`px-2.5 py-1 rounded-full text-[10px] font-black transition-all cursor-pointer ${
                  durationScope === 'all' ? 'bg-[#0288D1] text-white shadow-xs' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                Semua
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between pt-1">
        <div className="w-full md:flex-1 max-w-3xl">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama murid"
            className="w-full bg-white/95 rounded-full px-7 py-3.5 text-sm font-bold text-[#35264E] placeholder-gray-400 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-purple-50/70 outline-none focus:ring-2 focus:ring-[#BA5BC9]"
          />
        </div>

        <div className="bg-white/95 p-1 rounded-full shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-purple-50/70 flex items-center shrink-0">
          {['Semua', 'Aktif', 'Nonaktif'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilterStatus(tab)}
              className={`px-6 py-2 rounded-full text-xs font-black transition-all cursor-pointer ${
                filterStatus === tab
                  ? 'bg-[#BA5BC9] text-white shadow-[0_3px_10px_rgba(186,91,201,0.35)]'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Murid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-1">
        {filteredStudents.map((student, idx) => {
          const headerColor = CARD_HEADER_STYLES[idx % CARD_HEADER_STYLES.length];
          return (
            <div
              key={student.id}
              onClick={() => onSelectStudent(student)}
              className="bg-white rounded-[32px] overflow-hidden shadow-[0_4px_20px_rgba(100,50,150,0.06)] hover:shadow-[0_8px_30px_rgba(100,50,150,0.12)] cursor-pointer transition-all duration-300 transform hover:-translate-y-1.5 group flex flex-col justify-between"
            >
              <div className={`h-28 ${headerColor} relative flex items-center justify-center`}>
                <div className="absolute -bottom-9 left-1/2 -translate-x-1/2">
                  <div className="w-[74px] h-[74px] rounded-full ring-4 ring-white shadow-[0_4px_12px_rgba(0,0,0,0.08)] bg-white overflow-hidden flex items-center justify-center group-hover:scale-105 transition-transform">
                    <AvatarIcon type={student.avatar} className="w-full h-full" />
                  </div>
                </div>
              </div>

              <div className="pt-12 pb-6 px-4 text-center">
                <h4 className="font-black text-[#2E1F47] text-[17px] group-hover:text-[#BA5BC9] transition-colors leading-tight">
                  {student.name}
                </h4>
                <p className="text-[12px] font-bold text-gray-400 mt-1">
                  {student.grade}
                </p>

                <div className="mt-3">
                  <span
                    className={`inline-block px-4 py-1 text-[11px] font-black rounded-full ${
                      student.status === 'Aktif'
                        ? 'bg-[#E7F8F0] text-[#1EB564]'
                        : 'bg-[#F0ECFA] text-[#7861C4]'
                    }`}
                  >
                    {student.status}
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        <div
          onClick={onOpenAddStudent}
          className="border-2 border-dashed border-[#BA5BC9]/50 rounded-[32px] min-h-[230px] flex flex-col items-center justify-center cursor-pointer hover:bg-white/60 transition-all group hover:scale-[1.02] shadow-[0_2px_12px_rgba(186,91,201,0.04)]"
        >
          <div className="w-13 h-13 rounded-full bg-[#F3E5F5] text-[#BA5BC9] flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-sm">
            <Plus className="w-6 h-6 stroke-[3]" />
          </div>
          <span className="font-black text-sm text-[#BA5BC9]">
            Tambah murid
          </span>
        </div>
      </div>
    </div>
  );
}