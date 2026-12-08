import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function ModalConfirmDelete({ 
  isOpen, 
  title = "Hapus Data?", 
  message = "Apakah kamu yakin ingin menghapus data ini? Tindakan ini tidak dapat dibatalkan.", 
  onConfirm, 
  onCancel 
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-[32px] p-7 max-w-sm w-full shadow-[0_10px_40px_rgba(50,20,80,0.18)] text-center space-y-4 animate-in fade-in zoom-in duration-200 border border-purple-50">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 mx-auto flex items-center justify-center shadow-inner">
          <AlertTriangle className="w-7 h-7 stroke-[2.5]" />
        </div>
        
        <div>
          <h4 className="text-xl font-black text-[#2E1F47]">{title}</h4>
          <p className="text-xs text-gray-500 font-bold mt-1.5 leading-relaxed">
            {message}
          </p>
        </div>

        <div className="flex gap-2.5 justify-center pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-full text-xs font-black text-gray-500 bg-gray-100 hover:bg-gray-200 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-6 py-2.5 rounded-full text-xs font-black text-white bg-rose-500 hover:bg-rose-600 shadow-md shadow-rose-200 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            Ya, Hapus
          </button>
        </div>
      </div>
    </div>
  );
}