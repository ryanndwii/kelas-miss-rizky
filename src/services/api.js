const API_URL = import.meta.env.VITE_API_URL || '/api';

export const getStats = (month) => 
  fetch(`${API_URL}/stats${month ? `?month=${encodeURIComponent(month)}` : ''}`).then((res) => res.json());

// Murid
export const getStudents = () => 
  fetch(`${API_URL}/students`).then((res) => res.json());

export const addStudent = (studentData) =>
  fetch(`${API_URL}/students`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(studentData),
  }).then((res) => res.json());

export const updateStudent = (id, studentData) =>
  fetch(`${API_URL}/students/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(studentData),
  }).then((res) => res.json());

export const deleteStudent = (id) =>
  fetch(`${API_URL}/students/${id}`, {
    method: 'DELETE',
  }).then((res) => res.json());

// Aktivitas
export const addStudentActivity = (studentId, activityData) =>
  fetch(`${API_URL}/students/${studentId}/activities`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(activityData),
  }).then((res) => res.json());

export const updateActivity = (id, activityData) =>
  fetch(`${API_URL}/activities/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(activityData),
  }).then((res) => res.json());

export const deleteActivity = (id) =>
  fetch(`${API_URL}/activities/${id}`, {
    method: 'DELETE',
  }).then((res) => res.json());

// Materi Siswa
export const addStudentMaterial = (studentId, materialData) =>
  fetch(`${API_URL}/students/${studentId}/materials`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(materialData),
  }).then((res) => res.json());

export const updateStudentMaterial = (studentId, materialId, materialData) =>
  fetch(`${API_URL}/students/${studentId}/materials/${materialId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(typeof materialData === 'string' ? { status: materialData } : materialData),
  }).then((res) => res.json());

export const deleteStudentMaterial = (studentId, materialId) =>
  fetch(`${API_URL}/students/${studentId}/materials/${materialId}`, {
    method: 'DELETE',
  }).then((res) => res.json());

// Kategori Materi
export const getCategories = () =>
  fetch(`${API_URL}/categories`).then((res) => res.json());

export const addCategory = (name) =>
  fetch(`${API_URL}/categories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  }).then((res) => res.json());

export const updateCategory = (id, name, oldName) =>
  fetch(`${API_URL}/categories/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, oldName }),
  }).then((res) => res.json());

export const deleteCategory = (id) =>
  fetch(`${API_URL}/categories/${id}`, {
    method: 'DELETE',
  }).then((res) => res.json());

// Materi Utama (Kirim FormData untuk upload file fisik asli)
export const getMaterials = () => 
  fetch(`${API_URL}/materials`).then((res) => res.json());

export const uploadMaterial = (formData) =>
  fetch(`${API_URL}/materials/upload`, {
    method: 'POST',
    body: formData, // Multer menangani FormData multipart otomatis
  }).then((res) => res.json());

export const updateMaterial = (id, formData) =>
  fetch(`${API_URL}/materials/${id}`, {
    method: 'PUT',
    body: formData,
  }).then((res) => res.json());

export const deleteMaterial = (id) =>
  fetch(`${API_URL}/materials/${id}`, {
    method: 'DELETE',
  }).then((res) => res.json());