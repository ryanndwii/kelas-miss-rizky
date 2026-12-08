import React, { useState } from 'react';
import { X, Calendar as CalendarIcon, Clock } from 'lucide-react';

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export default function ModalAddActivity({ isOpen, onClose, onSave, student }) {
  if (!isOpen) return null;

  // Format default hari ini: YYYY-MM-DD
  const getTodayInputStr = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const [dateInput, setDateInput] = useState(getTodayInputStr());
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [duration, setDuration] = useState('60');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Hitung Hari, Tanggal, dan Bulan berdasarkan tanggal yang dipilih
    const parts = dateInput.split('-');
    const pickedDate = parts.length === 3 
      ? new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10))
      : new Date();

    const payload = {
      title: title.trim(),
      desc: desc.trim(),
      duration: parseInt(duration, 10) || 60,
      day: DAY_NAMES[pickedDate.getDay()],
      date: String(pickedDate.getDate()).padStart(2, '0'),
      month: `${MONTH_NAMES[pickedDate.getMonth()]} ${pickedDate.getFullYear()}`
    };

    onSave(student.id, payload);
    setTitle('');
    setDesc('');
    setDuration('60');
    setDateInput(getTodayInputStr());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-[28px] p-6 max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between pb-3 border-b border-purple-50">
          <div>
            <h4 className="text-lg font-black text-[#2E1F47]">Catat Aktivitas Belajar</h4>
            <p className="text-xs text-gray-400 font-bold">Untuk murid: {student?.name}</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100 text-gray-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div>
            <label className="text-xs font-bold text-gray-500 block mb-1">
              Tanggal Pertemuan (Bisa pilih kemarin / bulan lalu)
            </label>
            <input
              type="date"
              required
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
              className="w-full bg-[#F6F4FB] rounded-xl px-4 py-2.5 text-xs font-bold text-[#2E1F47] outline-none focus:ring-2 focus:ring-[#BA5BC9] cursor-pointer"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 block mb-1">Topik Aktivitas / Pelajaran</label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Berhitung Penjumlahan & Huruf Vokal"
              className="w-full bg-[#F6F4FB] rounded-xl px-4 py-2.5 text-xs font-bold text-[#2E1F47] outline-none focus:ring-2 focus:ring-[#BA5BC9]"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 block mb-1">Catatan Tambahan (Opsional)</label>
            <textarea
              rows="2"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Catatan perkembangan atau evaluasi materi..."
              className="w-full bg-[#F6F4FB] rounded-xl px-4 py-2 text-xs font-bold text-[#2E1F47] outline-none focus:ring-2 focus:ring-[#BA5BC9] resize-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 block mb-1">Durasi Belajar</label>
            <div className="grid grid-cols-4 gap-1.5 mb-2">
              {[15, 30, 45, 60, 75, 90, 120].map((mins) => (
                <button
                  type="button"
                  key={mins}
                  onClick={() => setDuration(String(mins))}
                  className={`py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    duration === String(mins)
                      ? 'bg-[#BA5BC9] text-white'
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
                required
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="Menit"
                className="w-full bg-[#F6F4FB] rounded-xl px-4 py-2 text-xs font-bold text-[#2E1F47] outline-none focus:ring-2 focus:ring-[#BA5BC9]"
              />
              <span className="text-xs font-black text-gray-400 whitespace-nowrap">
                = {(parseInt(duration || 0, 10) / 60).toFixed(2)} Jam
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-xs font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-full text-xs font-black text-white bg-[#BA5BC9] hover:bg-[#AA49BA] shadow-md shadow-purple-200 cursor-pointer"
            >
              Simpan Aktivitas
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}