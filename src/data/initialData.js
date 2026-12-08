export const INITIAL_STUDENTS = [
  {
    id: 1,
    name: 'Aisyah Rahma',
    birthDate: '2020-05-12',
    grade: 'TK B',
    avatar: 'rabbit',
    status: 'Aktif',
    totalSessions: 48,
    totalHours: 62,
    monthSessions: 9,
    monthHours: 11,
    activities: [
      { id: 101, day: 'Sen', date: '07', month: 'Des 2026', title: 'Membaca dan menulis', desc: 'Huruf vokal, menulis nama', duration: 60 },
      { id: 102, day: 'Sab', date: '05', month: 'Des 2026', title: 'Berhitung', desc: 'Angka 1–20, penjumlahan', duration: 90 },
      { id: 103, day: 'Rab', date: '02', month: 'Des 2026', title: 'Menghafal doa pendek', desc: 'Doa sebelum makan', duration: 45 },
      { id: 104, day: 'Sen', date: '30', month: 'Nov 2026', title: 'Kreativitas dan motorik', desc: 'Mewarnai, menggunting', duration: 60 }
    ],
    materials: [
      { id: 201, title: 'Huruf vokal', status: 'Dikuasai' },
      { id: 202, title: 'Menulis nama', status: 'Dipelajari' },
      { id: 203, title: 'Angka 1–20', status: 'Perlu diulang' },
      { id: 204, title: 'Penjumlahan', status: 'Dipelajari' },
      { id: 205, title: 'Doa sebelum makan', status: 'Dikuasai' },
      { id: 206, title: 'Huruf konsonan', status: 'Belum dipelajari' }
    ]
  },
  { id: 2, name: 'Dimas Pratama', birthDate: '2019-03-14', grade: 'SD Kelas 1', avatar: 'cat', status: 'Aktif', totalSessions: 32, totalHours: 40, monthSessions: 8, monthHours: 10, activities: [], materials: [] },
  { id: 3, name: 'Naura Azzahra', birthDate: '2021-08-22', grade: 'TK A', avatar: 'unicorn', status: 'Aktif', totalSessions: 20, totalHours: 24, monthSessions: 6, monthHours: 8, activities: [], materials: [] },
  { id: 4, name: 'Farhan Kurniawan', birthDate: '2018-11-05', grade: 'SD Kelas 2', avatar: 'bear', status: 'Aktif', totalSessions: 42, totalHours: 50, monthSessions: 8, monthHours: 10, activities: [], materials: [] },
  { id: 5, name: 'Keisha Salsabila', birthDate: '2020-02-18', grade: 'TK B', avatar: 'panda', status: 'Aktif', totalSessions: 18, totalHours: 22, monthSessions: 4, monthHours: 5, activities: [], materials: [] },
  { id: 6, name: 'Rafi Maulana', birthDate: '2019-09-09', grade: 'SD Kelas 1', avatar: 'chick', status: 'Aktif', totalSessions: 28, totalHours: 35, monthSessions: 7, monthHours: 9, activities: [], materials: [] },
  { id: 7, name: 'Zahra Humaira', birthDate: '2017-06-30', grade: 'SD Kelas 3', avatar: 'rabbit', status: 'Nonaktif', totalSessions: 12, totalHours: 15, monthSessions: 0, monthHours: 0, activities: [], materials: [] }
];

export const INITIAL_MATERIALS = [
  { id: 1, title: 'Angka 1–20', type: 'PDF', category: 'Berhitung', bg: 'bg-[#FDE4EA]', text: 'text-[#F06292]' },
  { id: 2, title: 'Huruf vokal', type: 'PDF', category: 'Membaca', bg: 'bg-[#E9E2F7]', text: 'text-[#9575CD]' },
  { id: 3, title: 'Doa sebelum makan', type: 'IMG', category: 'Berdoa', bg: 'bg-[#FFF3CF]', text: 'text-[#F5B041]' },
  { id: 4, title: 'Penjumlahan dasar', type: 'PDF', category: 'Berhitung', bg: 'bg-[#FDE4EA]', text: 'text-[#F06292]' },
  { id: 5, title: 'Menulis huruf A–E', type: 'IMG', category: 'Menulis', bg: 'bg-[#DDF4FE]', text: 'text-[#4FC3F7]' },
  { id: 6, title: 'Cerita pendek', type: 'DOC', category: 'Membaca', bg: 'bg-[#E9E2F7]', text: 'text-[#9575CD]' },
  { id: 7, title: 'Lembar mewarnai', type: 'IMG', category: 'Kreativitas', bg: 'bg-[#DCF6E8]', text: 'text-[#4DB6AC]' },
  { id: 8, title: 'Doa harian', type: 'PDF', category: 'Berdoa', bg: 'bg-[#FFF3CF]', text: 'text-[#F5B041]' },
  { id: 9, title: 'Huruf konsonan', type: 'PDF', category: 'Membaca', bg: 'bg-[#E9E2F7]', text: 'text-[#9575CD]' }
];