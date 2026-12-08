import React, { useState, useEffect } from 'react';

export default function ModalActivity({ isOpen, onClose, onSave, editActivity = null }) {
  if (!isOpen) return null;

  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [duration, setDuration] = useState('60');

  useEffect(() => {
    if (editActivity) {
      setTitle(editActivity.title || '');
      setDesc(editActivity.desc || '');
      setDuration(String(editActivity.duration || 60));
    } else {
      setTitle('');
      setDesc('');
      setDuration('60');
    }
  }, [editActivity, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const now = new Date();
    const dayStr = editActivity?.day || days[now.getDay()];
    const dateStr = editActivity?.date || String(now.getDate()).padStart(2, '0');
    const monthStr = editActivity?.month || 'Des 2026';

    onSave({
      ...(editActivity || {}),
      title: title.trim(),
      desc: desc.trim(),
      duration: parseInt(duration, 10) || 60,
      day: dayStr,
      date: dateStr,
      month: monthStr
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-[32px] p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-200">
        <h3 className="text-2xl font-black text-[#2E1F47] text-center mb-6">
          {editActivity ? 'Edit Aktivitas Belajar' : 'Tambah Aktivitas Siswa'}
        </h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
              Topik Pembelajaran
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Membaca dan menulis"
              className="w-full bg-[#F6F4FB] rounded-2xl px-5 py-3 text-[#2E1F47] font-bold text-sm focus:ring-2 focus:ring-[#BA5BC9] outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
              Keterangan Materi
            </label>
            <textarea
              rows="3"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Contoh: Huruf vokal, mengenal suku kata"
              className="w-full bg-[#F6F4FB] rounded-2xl px-5 py-3 text-[#2E1F47] font-bold text-sm focus:ring-2 focus:ring-[#BA5BC9] outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
              Durasi Aktivitas (Menit)
            </label>
            <div className="flex gap-2 mb-2">
              {[30, 45, 60, 90, 120].map((mins) => (
                <button
                  type="button"
                  key={mins}
                  onClick={() => setDuration(String(mins))}
                  className={`px-3 py-1 rounded-full text-xs font-black transition-all ${
                    duration === String(mins) ? 'bg-[#BA5BC9] text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {mins}m
                </button>
              ))}
            </div>
            <input
              type="number"
              min="5"
              step="5"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full bg-[#F6F4FB] rounded-2xl px-5 py-3 text-[#2E1F47] font-bold text-sm focus:ring-2 focus:ring-[#BA5BC9] outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-full text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-7 py-2.5 rounded-full text-xs font-black text-white bg-[#BA5BC9] hover:bg-[#AA49BA] shadow-md shadow-purple-200"
            >
              Simpan Aktivitas
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}