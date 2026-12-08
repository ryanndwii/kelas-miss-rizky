import React, { useState, useRef } from 'react';
import { 
  Upload, 
  Plus, 
  Edit2, 
  Trash2, 
  FileUp, 
  ArrowLeft, 
  ExternalLink, 
  BookOpen,
  Eye
} from 'lucide-react';
import ModalConfirmDelete from './ModalConfirmDelete';

const TYPE_STYLES = {
  'PDF': { bg: 'bg-[#FCE1EB]', text: 'text-[#F472B6]' },
  'CANVA': { bg: 'bg-[#D5EDFA]', text: 'text-[#0288D1]' },
  'IMG': { bg: 'bg-[#FEF6C7]', text: 'text-[#F59E0B]' },
  'DOC': { bg: 'bg-[#E1DCFA]', text: 'text-[#9A87EE]' },
  'VIDEO': { bg: 'bg-[#FFEBEE]', text: 'text-[#E53935]' }
};

export default function MaterialsView({ 
  materials = [], 
  categories = [],
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onUploadMaterial, 
  onEditMaterial, 
  onDeleteMaterial 
}) {
  const [selectedCat, setSelectedCat] = useState('Semua');

  // Modal Kategori (Tambah & Edit)
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [editingCatObj, setEditingCatObj] = useState(null);
  const [catNameInput, setCatNameInput] = useState('');
  const [deletingCatId, setDeletingCatId] = useState(null);

  // Modal Upload & Edit Materi
  const [isMaterialModalOpen, setIsMaterialModalOpen] = useState(false);
  const [editingMat, setEditingMat] = useState(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [fileType, setFileType] = useState('PDF');
  const [selectedFileObj, setSelectedFileObj] = useState(null);
  const [previewName, setPreviewName] = useState('');

  const [deletingMatId, setDeletingMatId] = useState(null);
  const [openedMaterial, setOpenedMaterial] = useState(null);

  const fileInputRef = useRef(null);

  const safeMaterials = Array.isArray(materials) ? materials : [];
  const safeCategories = Array.isArray(categories) && categories.length > 0 
    ? categories 
    : [
        { id: 1, name: 'Berhitung' },
        { id: 2, name: 'Membaca' },
        { id: 3, name: 'Berdoa' },
        { id: 4, name: 'Menulis' },
        { id: 5, name: 'Kreativitas' }
      ];

  const filtered = selectedCat === 'Semua'
    ? safeMaterials
    : safeMaterials.filter((m) => m.category === selectedCat);

  const handleFilePicked = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    let detectedType = 'PDF';
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) detectedType = 'IMG';
    else if (['doc', 'docx'].includes(ext)) detectedType = 'DOC';
    else if (['mp4', 'mkv', 'webm'].includes(ext)) detectedType = 'VIDEO';
    else if (ext === 'pdf') detectedType = 'PDF';

    setEditingMat(null);
    setSelectedFileObj(file);
    setTitle(file.name.replace(/\.[^/.]+$/, ""));
    setFileType(detectedType);
    setPreviewName(file.name);
    setCategory(selectedCat !== 'Semua' ? selectedCat : safeCategories[0]?.name || 'Berhitung');
    setIsMaterialModalOpen(true);

    e.target.value = '';
  };

  const handleOpenEdit = (mat) => {
    setEditingMat(mat);
    setSelectedFileObj(null);
    setTitle(mat.title);
    setCategory(mat.category);
    setFileType(mat.type || 'PDF');
    setPreviewName(mat.fileName || '');
    setIsMaterialModalOpen(true);
  };

  const handleSaveMaterial = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const styling = TYPE_STYLES[fileType] || TYPE_STYLES['PDF'];
    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('category', category);
    formData.append('type', fileType);
    formData.append('bg', styling.bg);
    formData.append('text', styling.text);

    if (selectedFileObj) {
      formData.append('file', selectedFileObj);
    }

    if (editingMat) {
      onEditMaterial(editingMat.id, formData);
    } else {
      onUploadMaterial(formData);
    }
    setIsMaterialModalOpen(false);
  };

  // Kategori Handlers
  const handleOpenAddCategory = () => {
    setEditingCatObj(null);
    setCatNameInput('');
    setIsCatModalOpen(true);
  };

  const handleOpenEditCategory = (cat) => {
    setEditingCatObj(cat);
    setCatNameInput(cat.name);
    setIsCatModalOpen(true);
  };

  const handleSaveCategory = (e) => {
    e.preventDefault();
    if (!catNameInput.trim()) return;

    if (editingCatObj) {
      onUpdateCategory(editingCatObj.id, catNameInput.trim(), editingCatObj.name);
    } else {
      onAddCategory(catNameInput.trim());
    }
    setIsCatModalOpen(false);
  };

  const getFileFullUrl = (filePath) => {
    if (!filePath) return '';
    if (filePath.startsWith('http://') || filePath.startsWith('https://')) return filePath;
    return `http://localhost:5000${filePath}`;
  };

  return (
    <div className="space-y-6 select-none">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFilePicked} 
        className="hidden" 
        accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.mp4,.webm" 
      />

      <div>
        <h1 className="text-[40px] font-black text-[#2E1F47] tracking-tight leading-none">
          Materi
        </h1>
        <p className="text-gray-400 font-bold text-sm mt-2">{safeMaterials.length} file materi tersimpan</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Kolom Kategori dengan Ikon Ditonjolkan */}
        <div className="space-y-3">
          <div className="bg-white p-3 rounded-[28px] border border-purple-50 shadow-sm space-y-1.5">
            <button
              onClick={() => setSelectedCat('Semua')}
              className={`w-full flex items-center justify-between px-5 py-3 rounded-2xl text-xs font-black transition-all cursor-pointer ${
                selectedCat === 'Semua' ? 'bg-[#BA5BC9] text-white shadow-md' : 'text-gray-600 hover:bg-purple-50'
              }`}
            >
              <span>Semua</span>
              <span className={`text-[11px] px-2 py-0.5 rounded-full ${selectedCat === 'Semua' ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'}`}>
                {safeMaterials.length}
              </span>
            </button>

            {safeCategories.map((cat) => {
              const count = safeMaterials.filter((m) => m.category === cat.name).length;
              return (
                <div 
                  key={cat.id || cat.name} 
                  className={`flex items-center justify-between px-3 py-2 rounded-2xl transition-all ${
                    selectedCat === cat.name ? 'bg-purple-50/70 border border-purple-100' : 'hover:bg-gray-50'
                  }`}
                >
                  <button
                    onClick={() => setSelectedCat(cat.name)}
                    className="flex-1 text-left flex items-center justify-between text-xs font-black text-gray-700 hover:text-[#BA5BC9] cursor-pointer"
                  >
                    <span className="truncate pr-2">{cat.name}</span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-white text-gray-500 font-bold shadow-xs">
                      {count}
                    </span>
                  </button>

                  {/* Ikon Edit & Hapus Kategori Jelas & Terlihat */}
                  <div className="flex items-center gap-1 ml-2 shrink-0">
                    <button
                      onClick={() => handleOpenEditCategory(cat)}
                      className="w-7 h-7 rounded-full bg-purple-50 hover:bg-[#BA5BC9] text-[#BA5BC9] hover:text-white flex items-center justify-center transition-all cursor-pointer shadow-xs"
                      title="Edit Nama Kategori"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeletingCatId(cat.id)}
                      className="w-7 h-7 rounded-full bg-rose-50 hover:bg-rose-500 text-rose-500 hover:text-white flex items-center justify-center transition-all cursor-pointer shadow-xs"
                      title="Hapus Kategori"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={handleOpenAddCategory}
            className="w-full py-3 rounded-2xl border-2 border-dashed border-[#BA5BC9]/50 text-[#BA5BC9] text-xs font-black flex items-center justify-center gap-1.5 hover:bg-white/60 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Tambah Kategori</span>
          </button>
        </div>

        {/* Kolom Grid Materi */}
        <div className="lg:col-span-3 space-y-6">
          <div className="border-2 border-dashed border-[#BA5BC9]/40 rounded-[32px] p-6 bg-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#E1DCFA] flex items-center justify-center text-[#BA5BC9] shrink-0">
                <Upload className="w-7 h-7" />
              </div>
              <div>
                <h4 className="font-black text-[#2E1F47] text-base">Unggah materi</h4>
                <p className="text-xs text-gray-400 font-bold">Pilih berkas PDF, dokumen, atau gambar dari komputermu</p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#FCE1EB] text-[#F472B6]">PDF</span>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#FEF6C7] text-[#D97706]">Gambar</span>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#FFEBEE] text-[#E53935]">Video</span>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#E1DCFA] text-[#7E57C2]">Word / DOC</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="bg-[#BA5BC9] hover:bg-[#AA49BA] text-white px-7 py-3 rounded-full text-xs font-black shadow-md shadow-purple-200 transition-all hover:scale-105 shrink-0 cursor-pointer flex items-center gap-2"
            >
              <FileUp className="w-4 h-4" />
              <span>Pilih file</span>
            </button>
          </div>

          {/* Grid Kartu Materi */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
            {filtered.map((mat) => {
              const style = TYPE_STYLES[mat.type] || TYPE_STYLES['PDF'];
              return (
                <div
                  key={mat.id}
                  className="bg-white rounded-[28px] p-4 border border-purple-50 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-md transition-all group flex flex-col justify-between"
                >
                  <div 
                    onClick={() => setOpenedMaterial(mat)}
                    className="cursor-pointer"
                    title="Klik untuk membuka materi"
                  >
                    <div className={`h-28 rounded-2xl ${style.bg} flex flex-col items-center justify-center font-black text-2xl ${style.text} tracking-wider shadow-inner group-hover:scale-[1.02] transition-transform`}>
                      <span>{mat.type}</span>
                      <span className="text-[10px] font-bold opacity-80 mt-1 flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" /> Buka File
                      </span>
                    </div>
                    <div className="pt-3">
                      <h5 className="font-black text-sm text-[#2E1F47] group-hover:text-[#BA5BC9] transition-colors line-clamp-2">
                        {mat.title}
                      </h5>
                      <span className="inline-block mt-2 px-3 py-0.5 text-[10px] font-black rounded-full bg-purple-50 text-[#7E57C2]">
                        {mat.category}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 pt-3 mt-2 border-t border-gray-100">
                    <button
                      onClick={() => handleOpenEdit(mat)}
                      title="Edit Informasi Materi"
                      className="p-1.5 rounded-lg text-gray-400 hover:text-[#BA5BC9] hover:bg-purple-50 transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeletingMatId(mat.id)}
                      title="Hapus Materi"
                      className="p-1.5 rounded-lg text-gray-400 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* MODAL VIEWER MATERI (BUKA FILE ASLI) */}
      {openedMaterial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[32px] p-6 max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <button
                onClick={() => setOpenedMaterial(null)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs transition-all cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>← Kembali</span>
              </button>

              <div className="flex items-center gap-2">
                <span className="text-xs font-black px-3 py-1 rounded-full bg-purple-100 text-[#BA5BC9]">
                  {openedMaterial.category} &bull; {openedMaterial.type}
                </span>
                {openedMaterial.filePath && (
                  <a
                    href={getFileFullUrl(openedMaterial.filePath)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 bg-[#BA5BC9] text-white px-3.5 py-1.5 rounded-full text-xs font-bold hover:bg-[#AA49BA] cursor-pointer"
                  >
                    <span>Tab Baru</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>

            <div className="py-4 overflow-y-auto flex-1 space-y-3">
              <h3 className="text-xl font-black text-[#2E1F47]">{openedMaterial.title}</h3>
              {openedMaterial.fileName && (
                <p className="text-xs font-bold text-gray-400">Berkas: {openedMaterial.fileName}</p>
              )}

              {openedMaterial.type === 'IMG' && openedMaterial.filePath ? (
                <div className="rounded-2xl overflow-hidden border border-purple-100 bg-slate-50 flex items-center justify-center p-2">
                  <img 
                    src={getFileFullUrl(openedMaterial.filePath)} 
                    alt={openedMaterial.title} 
                    className="max-h-[60vh] max-w-full rounded-xl object-contain shadow-sm" 
                  />
                </div>
              ) : openedMaterial.type === 'VIDEO' && openedMaterial.filePath ? (
                <div className="rounded-2xl overflow-hidden border border-purple-100 bg-black flex items-center justify-center">
                  <video controls className="max-h-[60vh] w-full">
                    <source src={getFileFullUrl(openedMaterial.filePath)} />
                  </video>
                </div>
              ) : openedMaterial.type === 'PDF' && openedMaterial.filePath ? (
                <div className="w-full h-[65vh] rounded-2xl overflow-hidden border border-purple-100">
                  <iframe 
                    src={getFileFullUrl(openedMaterial.filePath)} 
                    title={openedMaterial.title} 
                    className="w-full h-full"
                  />
                </div>
              ) : (
                <div className="p-10 text-center bg-purple-50/50 rounded-2xl border border-dashed border-[#BA5BC9]/40 space-y-3">
                  <BookOpen className="w-14 h-14 text-[#BA5BC9] mx-auto opacity-70" />
                  <p className="text-base font-black text-[#2E1F47]">{openedMaterial.title}</p>
                  <p className="text-xs text-gray-500 font-bold max-w-md mx-auto">
                    Berkas format {openedMaterial.type} telah tersimpan di server. Anda dapat membuka atau mengunduhnya.
                  </p>
                  {openedMaterial.filePath && (
                    <a
                      href={getFileFullUrl(openedMaterial.filePath)}
                      download
                      className="inline-block bg-[#BA5BC9] text-white px-6 py-2.5 rounded-full text-xs font-black shadow-md shadow-purple-200"
                    >
                      Unduh Berkas
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => setOpenedMaterial(null)}
                className="px-6 py-2 rounded-full text-xs font-bold bg-gray-100 text-gray-600 hover:bg-gray-200 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tambah / Edit Kategori */}
      {isCatModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[32px] p-7 max-w-sm w-full shadow-2xl animate-in fade-in zoom-in duration-200">
            <h4 className="text-xl font-black text-[#2E1F47] mb-4 text-center">
              {editingCatObj ? 'Edit Nama Kategori' : 'Tambah Kategori'}
            </h4>
            <form onSubmit={handleSaveCategory} className="space-y-4">
              <input
                type="text"
                required
                autoFocus
                value={catNameInput}
                onChange={(e) => setCatNameInput(e.target.value)}
                placeholder="Contoh: Menulis, Sains"
                className="w-full bg-[#F6F4FB] rounded-2xl px-5 py-3 text-sm font-bold text-[#2E1F47] outline-none focus:ring-2 focus:ring-[#BA5BC9]"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCatModalOpen(false)}
                  className="px-5 py-2.5 rounded-full text-xs font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full text-xs font-black text-white bg-[#BA5BC9] hover:bg-[#AA49BA] cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Judul Materi Sebelum Upload */}
      {isMaterialModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[32px] p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-200">
            <h4 className="text-2xl font-black text-[#2E1F47] mb-6 text-center">
              {editingMat ? 'Edit Informasi Materi' : 'Konfirmasi Materi'}
            </h4>
            <form onSubmit={handleSaveMaterial} className="space-y-4">
              {previewName && (
                <div className="p-3 bg-purple-50 rounded-xl text-xs font-bold text-[#7E57C2] truncate">
                  Berkas: {previewName}
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                  Judul Materi
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Mengenal Huruf Vokal"
                  className="w-full bg-[#F6F4FB] rounded-2xl px-5 py-3 text-sm font-bold text-[#2E1F47] outline-none focus:ring-2 focus:ring-[#BA5BC9]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                  Kategori
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-[#F6F4FB] rounded-2xl px-5 py-3 text-sm font-bold text-[#2E1F47] outline-none focus:ring-2 focus:ring-[#BA5BC9]"
                >
                  {safeCategories.map((c) => (
                    <option key={c.id || c.name} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                  Format / Tipe
                </label>
                <select
                  value={fileType}
                  onChange={(e) => setFileType(e.target.value)}
                  className="w-full bg-[#F6F4FB] rounded-2xl px-5 py-3 text-sm font-bold text-[#2E1F47] outline-none focus:ring-2 focus:ring-[#BA5BC9]"
                >
                  <option value="PDF">PDF</option>
                  <option value="IMG">Gambar (JPG/PNG/WEBP)</option>
                  <option value="DOC">Dokumen (Word/DOC)</option>
                  <option value="VIDEO">Video Pembelajaran</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsMaterialModalOpen(false)}
                  className="px-6 py-2.5 rounded-full text-xs font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 rounded-full text-xs font-black text-white bg-[#BA5BC9] hover:bg-[#AA49BA] shadow-md shadow-purple-200 cursor-pointer"
                >
                  {editingMat ? 'Simpan' : 'Unggah Sekarang'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Hapus Materi Tema Pastel Seragam */}
      <ModalConfirmDelete
        isOpen={Boolean(deletingMatId)}
        title="Hapus Berkas Materi?"
        message="Berkas materi ini akan dihapus permanen dari server dan daftar pembelajaran."
        onCancel={() => setDeletingMatId(null)}
        onConfirm={async () => {
          await onDeleteMaterial(deletingMatId);
          setDeletingMatId(null);
        }}
      />

      {/* Modal Hapus Kategori Tema Pastel Seragam */}
      <ModalConfirmDelete
        isOpen={Boolean(deletingCatId)}
        title="Hapus Kategori?"
        message="Kategori materi ini akan dihapus dari daftar."
        onCancel={() => setDeletingCatId(null)}
        onConfirm={async () => {
          await onDeleteCategory(deletingCatId);
          setDeletingCatId(null);
        }}
      />
    </div>
  );
}