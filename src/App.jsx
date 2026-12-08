import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import DashboardView from './components/DashboardView';
import StudentDetailView from './components/StudentDetailView';
import MaterialsView from './components/MaterialsView';
import ModalStudent from './components/ModalStudent';
import ModalActivity from './components/ModalActivity';
import { 
  getStudents, 
  getStats, 
  addStudent, 
  updateStudent, 
  deleteStudent,
  addStudentActivity, 
  updateActivity, 
  deleteActivity,
  addStudentMaterial,
  updateStudentMaterial,
  deleteStudentMaterial,
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
  getMaterials, 
  uploadMaterial,
  updateMaterial,
  deleteMaterial
} from './services/api';

export default function App() {
  const [nav, setNav] = useState('murid');
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [loading, setLoading] = useState(true);

  // Toast Notifikasi Halus
  const [toast, setToast] = useState(null);

  const showToast = (message, icon = "✨") => {
    setToast({ message, icon });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  // State Modal Murid & Aktivitas
  const [isModalStudentOpen, setIsModalStudentOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);

  const [isModalActivityOpen, setIsModalActivityOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [studentsData, materialsData, statsData, categoriesData] = await Promise.all([
        getStudents().catch(() => []),
        getMaterials().catch(() => []),
        getStats().catch(() => null),
        getCategories().catch(() => [])
      ]);
      setStudents(Array.isArray(studentsData) ? studentsData : []);
      setMaterials(Array.isArray(materialsData) ? materialsData : []);
      setStats(statsData);
      setCategories(Array.isArray(categoriesData) ? categoriesData : []);
    } catch (err) {
      console.error('Gagal mengambil data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const currentStudent = students.find((s) => s.id === selectedStudentId);

  // Murid Handlers
  const handleSaveStudent = async (studentData) => {
    try {
      if (studentData.id) {
        await updateStudent(studentData.id, studentData);
        showToast('Profil murid berhasil diperbarui!', '🌸');
      } else {
        await addStudent(studentData);
        showToast('Murid baru berhasil ditambahkan!', '🎉');
      }
      await loadData();
    } catch (err) {
      console.error('Gagal menyimpan murid:', err);
    }
  };

  const handleDeleteStudent = async (studentId) => {
    try {
      await deleteStudent(studentId);
      setSelectedStudentId(null);
      showToast('Murid berhasil dihapus.', '🗑️');
      await loadData();
    } catch (err) {
      console.error('Gagal menghapus murid:', err);
    }
  };

  // Aktivitas Handlers
  const handleSaveActivity = async (activityData) => {
    if (!currentStudent) return;
    try {
      if (activityData.id) {
        await updateActivity(activityData.id, activityData);
        showToast('Aktivitas belajar berhasil diedit!', '⭐');
      } else {
        await addStudentActivity(currentStudent.id, activityData);
        showToast('Aktivitas baru berhasil dicatat!', '✨');
      }
      await loadData();
    } catch (err) {
      console.error('Gagal menyimpan aktivitas:', err);
    }
  };

  const handleDeleteActivity = async (activityId) => {
    try {
      await deleteActivity(activityId);
      showToast('Aktivitas belajar telah dihapus.', '🗑️');
      await loadData();
    } catch (err) {
      console.error('Gagal menghapus aktivitas:', err);
    }
  };

  // Materi Siswa
  const handleAddStudentMaterial = async (studentId, matData) => {
    try {
      await addStudentMaterial(studentId, matData);
      showToast('Materi siswa berhasil ditambahkan!', '📚');
      await loadData();
    } catch (err) {
      console.error('Gagal menambah materi siswa:', err);
    }
  };

  const handleUpdateStudentMaterial = async (studentId, materialId, matData) => {
    try {
      await updateStudentMaterial(studentId, materialId, matData);
      showToast('Materi siswa berhasil diperbarui!', '✨');
      await loadData();
    } catch (err) {
      console.error('Gagal mengubah materi siswa:', err);
    }
  };

  const handleDeleteStudentMaterial = async (studentId, materialId) => {
    try {
      await deleteStudentMaterial(studentId, materialId);
      showToast('Materi siswa telah dihapus.', '🗑️');
      await loadData();
    } catch (err) {
      console.error('Gagal menghapus materi siswa:', err);
    }
  };

  // Kategori Handlers
  const handleAddCategory = async (catName) => {
    try {
      await addCategory(catName);
      showToast('Kategori baru berhasil dibuat!', '🏷️');
      await loadData();
    } catch (err) {
      console.error('Gagal menambah kategori:', err);
    }
  };

  const handleUpdateCategory = async (id, name, oldName) => {
    try {
      await updateCategory(id, name, oldName);
      showToast('Nama kategori berhasil diubah!', '✨');
      await loadData();
    } catch (err) {
      console.error('Gagal mengubah kategori:', err);
    }
  };

  const handleDeleteCategory = async (id) => {
    try {
      await deleteCategory(id);
      showToast('Kategori telah dihapus.', '🗑️');
      await loadData();
    } catch (err) {
      console.error('Gagal menghapus kategori:', err);
    }
  };

  // Materi Utama Handlers
  const handleUploadMaterial = async (formData) => {
    try {
      await uploadMaterial(formData);
      showToast('Berkas materi berhasil diunggah!', '📁');
      await loadData();
    } catch (err) {
      console.error('Gagal mengunggah materi:', err);
    }
  };

  const handleEditMaterial = async (id, formData) => {
    try {
      await updateMaterial(id, formData);
      showToast('Materi berhasil diperbarui!', '✨');
      await loadData();
    } catch (err) {
      console.error('Gagal memperbarui materi:', err);
    }
  };

  const handleDeleteMaterial = async (id) => {
    try {
      await deleteMaterial(id);
      showToast('Materi telah dihapus.', '🗑️');
      await loadData();
    } catch (err) {
      console.error('Gagal menghapus materi:', err);
    }
  };

  return (
    <div className="min-h-screen pb-20 relative overflow-hidden font-sans">
      {/* Toast Notifikasi */}
      {toast && (
        <div className="fixed top-6 right-8 z-50 flex items-center gap-3 bg-white/95 backdrop-blur-md px-5 py-3.5 rounded-2xl shadow-[0_12px_35px_rgba(186,91,201,0.22)] border border-purple-100 animate-in slide-in-from-top-4 duration-300">
          <div className="w-8 h-8 rounded-full bg-[#FCE1EB] text-base flex items-center justify-center shrink-0">
            {toast.icon}
          </div>
          <div>
            <p className="text-xs font-black text-[#2E1F47]">{toast.message}</p>
            <p className="text-[10px] font-bold text-gray-400">Tersimpan otomatis</p>
          </div>
        </div>
      )}

      {/* ELEMEN DEKORASI KAWAII BERGERAK (POSISI LOVE DIPINDAHKAN JAUH DARI TEKS SALAM) */}
      
      {/* 1. Love Pink Kiri Atas (Dipindahkan ke pojok luar paling kiri atas agar bebas dari teks) */}
      <div 
        className="absolute top-28 left-6 text-[#FFAEC9] z-0 animate-heart-vivid interactive-sticker"
        title="Love Miss Rizky! 💖"
      >
        <svg className="w-7 h-7 fill-current drop-shadow-sm" viewBox="0 0 24 24">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      </div>

      {/* 2. Bintang Kuning Atas Kanan */}
      <div 
        className="absolute top-24 right-[25%] text-[#FFD13B] z-0 animate-float-vivid1 interactive-sticker"
        title="Bintang ceria! ✨"
      >
        <svg className="w-8 h-8 fill-current drop-shadow-sm" viewBox="0 0 24 24">
          <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
        </svg>
      </div>

      {/* 3. Bintang Ungu Kiri Tengah */}
      <div 
        className="absolute top-[480px] left-8 text-[#C991E8] z-0 animate-float-vivid2 interactive-sticker"
        title="Bintang ungu ✨"
      >
        <svg className="w-6 h-6 fill-current drop-shadow-sm" viewBox="0 0 24 24">
          <path d="M12 2L13.8 8.8L20 12L13.8 15.2L12 22L10.2 15.2L4 12L10.2 8.8L12 2Z" />
        </svg>
      </div>

      {/* 4. Love Pink Kanan Tengah */}
      <div 
        className="absolute top-[680px] right-10 text-[#FBA6C8] z-0 animate-heart-vivid interactive-sticker"
        title="Kasih sayang 💕"
      >
        <svg className="w-8 h-8 fill-current drop-shadow-sm" viewBox="0 0 24 24">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      </div>

      {/* 5. Bintang Kuning Kiri Bawah */}
      <div 
        className="absolute bottom-36 left-12 text-[#FFD13B] z-0 animate-float-vivid1 interactive-sticker"
        title="Bintang kecil ⭐"
      >
        <svg className="w-6 h-6 fill-current drop-shadow-sm" viewBox="0 0 24 24">
          <path d="M12 2L13.8 8.8L20 12L13.8 15.2L12 22L10.2 15.2L4 12L10.2 8.8L12 2Z" />
        </svg>
      </div>

      {/* 6. Bunga Ungu Kanan Bawah */}
      <div 
        className="absolute bottom-6 right-10 text-[#DFD0F7] z-0 animate-float-vivid2 interactive-sticker"
        title="Bunga ceria 🌸"
      >
        <svg className="w-14 h-14 fill-current drop-shadow-sm" viewBox="0 0 24 24">
          <circle cx="12" cy="6" r="3.5" />
          <circle cx="12" cy="18" r="3.5" />
          <circle cx="6" cy="12" r="3.5" />
          <circle cx="18" cy="12" r="3.5" />
          <circle cx="12" cy="12" r="3" fill="#FFF7ED" />
        </svg>
      </div>

      {/* 7. Awan Lembut Latar Belakang Bergerak Halus */}
      <div className="absolute -bottom-10 -left-10 w-48 h-28 bg-white/70 rounded-full blur-[2px] pointer-events-none -z-0 animate-cloud-drift"></div>
      <div className="absolute -bottom-16 left-20 w-40 h-32 bg-white/70 rounded-full blur-[2px] pointer-events-none -z-0 animate-cloud-drift"></div>

      <Header
        currentNav={nav}
        onNavChange={(newNav) => {
          setNav(newNav);
          setSelectedStudentId(null);
        }}
      />

      <main className="max-w-[1400px] mx-auto px-10 mt-2 relative z-10">
        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[50vh] text-[#BA5BC9] gap-3">
            <div className="w-10 h-10 border-4 border-pink-200 border-t-[#BA5BC9] rounded-full animate-spin"></div>
            <p className="text-sm font-black">Memuat data kelas...</p>
          </div>
        ) : nav === 'materi' ? (
          <MaterialsView
            materials={materials}
            categories={categories}
            onAddCategory={handleAddCategory}
            onUpdateCategory={handleUpdateCategory}
            onDeleteCategory={handleDeleteCategory}
            onUploadMaterial={handleUploadMaterial}
            onEditMaterial={handleEditMaterial}
            onDeleteMaterial={handleDeleteMaterial}
          />
        ) : selectedStudentId && currentStudent ? (
          <StudentDetailView
            student={currentStudent}
            onBack={() => setSelectedStudentId(null)}
            onOpenEditAvatar={() => {
              setEditingStudent(currentStudent);
              setIsModalStudentOpen(true);
            }}
            onDeleteStudent={handleDeleteStudent}
            onOpenAddActivity={() => {
              setEditingActivity(null);
              setIsModalActivityOpen(true);
            }}
            onOpenEditActivity={(act) => {
              setEditingActivity(act);
              setIsModalActivityOpen(true);
            }}
            onDeleteActivity={handleDeleteActivity}
            onAddStudentMaterial={handleAddStudentMaterial}
            onUpdateMaterial={handleUpdateStudentMaterial}
            onDeleteStudentMaterial={handleDeleteStudentMaterial}
          />
        ) : (
          <DashboardView
            students={students}
            stats={stats}
            onSelectStudent={(s) => setSelectedStudentId(s.id)}
            onOpenAddStudent={() => {
              setEditingStudent(null);
              setIsModalStudentOpen(true);
            }}
          />
        )}
      </main>

      <ModalStudent
        isOpen={isModalStudentOpen}
        onClose={() => setIsModalStudentOpen(false)}
        onSave={handleSaveStudent}
        editStudent={editingStudent}
      />

      <ModalActivity
        isOpen={isModalActivityOpen}
        onClose={() => setIsModalActivityOpen(false)}
        onSave={handleSaveActivity}
        editActivity={editingActivity}
      />
    </div>
  );
}