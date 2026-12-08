import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock } from 'lucide-react';

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export default function ModalActivity({ isOpen, onClose, onSave, student, initialData }) {
  if (!isOpen) return null;

  // Format default YYYY-MM-DD
  const formatDateToInput = (dateObj) => {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const [dateInput, setDateInput] = useState(formatDateToInput(new Date()));
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [duration, setDuration] = useState('60');

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setDesc(initialData.desc || '');
      setDuration(String(initialData.duration || 60));

      // Jika sedang edit aktivitas lama, sesuaikan tanggalnya
      const mIdx = MONTH_NAMES.findIndex((m) => initialData.month && initialData.month.includes(m));
      if (mIdx !== -1 && initialData.date) {
        const yMatch = initialData.month.match(/\d{4}/);
        const yVal = yMatch ? yMatch[0] : new Date().getFullYear();
        setDateInput(`${yVal}-${String(mIdx + 1).padStart(2, '0')}-${String(initialData.date).padStart(2, '0')}`);
      } else {
        setDateInput(formatDateToInput(new Date()));
      }
    } else {
      setTitle('');
      setDesc('');
      setDuration('60');
      setDateInput(formatDateToInput(new Date()));
    }
  }, [initialData, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Parse input tanggal (menghindari selisih timezone UTC)
    const [yearStr, monthStr, dayStr] = dateInput.split('-');
    const pickedDate = new Date(parseInt(yearStr, 10), parseInt(monthStr, 10) - 1, parseInt(dayStr, 10));

    const payload = {
      title: title.trim(),
      desc: desc.trim(),
      duration: parseInt(duration, 10) || 60,
      day: DAY_NAMES[pickedDate.getDay()],
      date: String(pickedDate.getDate()).padStart(2, '0'),
      month: `${MONTH_NAMES[pickedDate.getMonth()]} ${pickedDate.getFullYear()}`
    };

    onSave(payload);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-[28px] p-6 sm:p-7 max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between pb-3 border-b border-purple-50">
          <div>
            <h4 className="text-lg font-black text-[#2E1F47]">
              {initialData ? 'Edit Aktivitas Belajar' : 'Catat Aktivitas Belajar'}
            </h4>
            <p className="text-xs text-gray-400 font-bold">
              {student ? `Murid: ${student.name}` : 'Sesi Pembelajaran'}
            </p>
          </div>
          <button 
            type="button" 
            onClick={onClose} 
            className="p-1 rounded-full hover:bg-gray-100 text-gray-400 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div>
            <label className="text-xs font-bold text-gray-500 block mb-1">
              Tanggal Pertemuan
            </label>
            <input
              type="date"
              required
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
              className="w-full bg-[#F6F4FB] rounded-xl px-4 py-2.5 text-xs font-bold text-[#2E1F47] outline-none focus:ring-2 focus:ring-[#BA5BC9] cursor-pointer"
            />
            <span className="text-[10px] font-bold text-[#BA5BC9] mt-1 block">
              * Bisa pilih tanggal kemarin atau bulan lalu
            </span>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 block mb-1">Topik Aktivitas / Pelajaran</label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Belajar Berhitung & Menulis Nama"
              className="w-full bg-[#F6F4FB] rounded-xl px-4 py-2.5 text-xs font-bold text-[#2E1F47] outline-none focus:ring-2 focus:ring-[#BA5BC9]"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 block mb-1">Catatan Tambahan (Opsional)</label>
            <textarea
              rows="2"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Catatan perkembangan atau materi evaluasi..."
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
              {initialData ? 'Simpan Perubahan' : 'Simpan Aktivitas'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}