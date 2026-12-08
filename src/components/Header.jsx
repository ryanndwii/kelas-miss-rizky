import React from 'react';

export default function Header({ currentNav, onNavChange }) {
  return (
    <header className="flex items-center justify-between py-6 px-10 max-w-[1400px] mx-auto w-full select-none">
      {/* Profil Chip Miss Rizky di Sebelah Kiri (Menggantikan tulisan Kelas Miss Rizky) */}
      <div 
        onClick={() => onNavChange('murid')}
        className="flex items-center gap-3 bg-white/95 backdrop-blur-sm pl-2.5 pr-5 py-1.5 rounded-full shadow-[0_2px_12px_rgba(0,0,0,0.04)] border border-purple-50/70 hover:scale-105 transition-all cursor-pointer"
      >
        <div className="w-9 h-9 rounded-full bg-[#FCE1EB] text-[#D43A82] flex items-center justify-center font-black text-base shadow-xs">
          R
        </div>
        <span className="text-sm font-extrabold text-[#35264E]">Miss Rizky</span>
      </div>

      {/* Pill Switcher Navigasi [Murid | Materi] */}
      <div className="bg-white/90 backdrop-blur-sm p-1.5 rounded-full shadow-[0_2px_12px_rgba(186,91,201,0.08)] border border-purple-50/60 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onNavChange('murid')}
          className={`px-8 py-2 rounded-full font-black text-sm tracking-wide transition-all duration-300 cursor-pointer ${
            currentNav === 'murid'
              ? 'bg-[#BA5BC9] text-white shadow-[0_4px_12px_rgba(186,91,201,0.35)] scale-100'
              : 'text-gray-400 hover:text-gray-600 font-bold'
          }`}
        >
          Murid
        </button>
        <button
          type="button"
          onClick={() => onNavChange('materi')}
          className={`px-8 py-2 rounded-full font-black text-sm tracking-wide transition-all duration-300 cursor-pointer ${
            currentNav === 'materi'
              ? 'bg-[#BA5BC9] text-white shadow-[0_4px_12px_rgba(186,91,201,0.35)] scale-100'
              : 'text-gray-400 hover:text-gray-600 font-bold'
          }`}
        >
          Materi
        </button>
      </div>

      {/* Sisi Kanan Sebagai Penyeimbang Header */}
      <div className="hidden sm:flex items-center gap-2 text-xs font-black text-[#9C51B6] bg-purple-50/70 px-4 py-2 rounded-full border border-purple-100/60">
        <span>🌸 Kelas Ceria</span>
      </div>
    </header>
  );
}