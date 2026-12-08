import React, { useState, useEffect } from 'react';
import AvatarIcon from './AvatarIcon';

const AVATAR_OPTIONS = ['rabbit', 'cat', 'bear', 'panda', 'chick', 'unicorn'];

export default function ModalStudent({ isOpen, onClose, onSave, editStudent = null }) {
  if (!isOpen) return null;

  const [avatar, setAvatar] = useState('rabbit');
  const [name, setName] = useState('');
  const [grade, setGrade] = useState('TK B');
  const [status, setStatus] = useState('Aktif');

  useEffect(() => {
    if (editStudent) {
      setAvatar(editStudent.avatar || 'rabbit');
      setName(editStudent.name || '');
      setGrade(editStudent.grade || 'TK B');
      setStatus(editStudent.status || 'Aktif');
    } else {
      setAvatar('rabbit');
      setName('');
      setGrade('TK B');
      setStatus('Aktif');
    }
  }, [editStudent, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      ...(editStudent || {}),
      name: name.trim(),
      grade,
      avatar,
      status
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-[32px] p-8 max-w-md w-full shadow-2xl relative animate-in fade-in zoom-in duration-200">
        <h3 className="text-2xl font-black text-[#2E1F47] text-center mb-6">
          {editStudent ? 'Edit Informasi Murid' : 'Tambah murid'}
        </h3>

        <div className="grid grid-cols-3 gap-3 mb-6 bg-purple-50/50 p-4 rounded-2xl">
          {AVATAR_OPTIONS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setAvatar(item)}
              className={`p-2 rounded-2xl flex items-center justify-center transition-all ${
                avatar === item
                  ? 'border-2 border-[#BA5BC9] bg-white shadow-md scale-105'
                  : 'border-2 border-transparent hover:bg-white/60'
              }`}
            >
              <AvatarIcon type={item} className="w-16 h-16" />
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
              Nama lengkap
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Aisyah Rahma"
              className="w-full bg-[#F6F4FB] rounded-2xl px-5 py-3 text-[#2E1F47] font-bold text-sm focus:ring-2 focus:ring-[#BA5BC9] outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                Jenjang / Kelas
              </label>
              <input
                type="text"
                required
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                placeholder="TK B / SD Kelas 1"
                className="w-full bg-[#F6F4FB] rounded-2xl px-4 py-3 text-[#2E1F47] font-bold text-sm focus:ring-2 focus:ring-[#BA5BC9] outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-[#F6F4FB] rounded-2xl px-4 py-3 text-[#2E1F47] font-bold text-sm focus:ring-2 focus:ring-[#BA5BC9] outline-none"
              >
                <option value="Aktif">Aktif</option>
                <option value="Nonaktif">Nonaktif</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-full text-xs font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-7 py-2.5 rounded-full text-xs font-black text-white bg-[#BA5BC9] hover:bg-[#AA49BA] shadow-md shadow-purple-200 transition-colors"
            >
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}