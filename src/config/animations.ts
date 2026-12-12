import {
  AnimationSpeed,
  EntranceEffect,
  HeroImageEffect,
  HeroTransition,
  LoadingEffect,
} from '../types/school';

export interface AnimationOptionMeta<T extends string> {
  id: T;
  name: string;
  description: string;
  isRecommendedExtra?: boolean;
}

export const LOADING_EFFECT_LIST: AnimationOptionMeta<LoadingEffect>[] = [
  {
    id: 'preloader-spinner',
    name: 'Preloader & Loading Spinner',
    description:
      'Layar pembuka awal dengan cincin pemuatan berputar dan identitas sekolah saat halaman dimuat.',
  },
  {
    id: 'skeleton-screen',
    name: 'Skeleton Screen',
    description:
      'Kerangka abu-abu berbentuk blok teks, kartu, dan media yang menyerupai tata letak asli sebelum konten siap.',
  },
  {
    id: 'progress-bar',
    name: 'Progress Bar Muat Halaman',
    description:
      'Garis indikator dan persentase (0%–100%) yang menampilkan progres pemuatan data serta aset utama.',
  },
  {
    id: 'curtain-reveal',
    name: 'Editorial Curtain Reveal',
    description:
      'Tirai pembuka arsitektural yang tersibak halus dari tengah ke atas saat seluruh konten halaman siap ditampilkan.',
    isRecommendedExtra: true,
  },
  {
    id: 'none',
    name: 'Tanpa Efek Muat Awal',
    description: 'Tampilkan halaman secara langsung tanpa transisi pemuatan awal.',
  },
];

export const ENTRANCE_EFFECT_LIST: AnimationOptionMeta<EntranceEffect>[] = [
  {
    id: 'slide-up',
    name: 'Slide-Up Halus',
    description:
      'Elemen menggeser masuk perlahan dari bawah ke posisi akhir dengan kurva redaman alami.',
  },
  {
    id: 'fade-in',
    name: 'Fade-In',
    description:
      'Konten muncul secara bertahap melalui transisi opasitas yang tenang dan bersih.',
  },
  {
    id: 'slide-in',
    name: 'Slide-In Lateral',
    description:
      'Blok konten meluncur masuk dari sisi kiri untuk memberi arah baca editorial yang tegas.',
  },
  {
    id: 'zoom-in',
    name: 'Zoom-In Halus',
    description:
      'Kartu dan seksi membesar ringan dari skala 95% hingga ukuran penuh yang presisi.',
  },
  {
    id: 'blur-reveal',
    name: 'Focus Blur Reveal',
    description:
      'Elemen bertransisi dari kabur lembut menjadi fokus tajam saat memasuki area pandang.',
    isRecommendedExtra: true,
  },
  {
    id: 'none',
    name: 'Tanpa Animasi Masuk',
    description: 'Seluruh elemen langsung tampil statis tanpa gerakan masuk.',
  },
];

export const HERO_IMAGE_EFFECT_LIST: AnimationOptionMeta<HeroImageEffect>[] = [
  {
    id: 'blur-up',
    name: 'Blur-Up Transisi Gambar',
    description:
      'Gambar resolusi tinggi tampil dari bayangan kabur lembut lalu mengkristal tajam setelah selesai dimuat.',
  },
  {
    id: 'ken-burns',
    name: 'Ken Burns Cinematic Pan',
    description:
      'Gerakan zoom dan geser sinematik berkecepatan lambat pada visual hero kampus setelah foto termuat.',
  },
  {
    id: 'zoom-reveal',
    name: 'Zoom-Out Settle',
    description:
      'Foto utama memulai dari pembesaran ringan lalu menyusut halus ke bingkai aslinya.',
  },
  {
    id: 'crossfade',
    name: 'Soft Crossfade',
    description:
      'Pergantian halus dari kerangka latar ke foto penuh begitu aset gambar selesai diunduh.',
  },
  {
    id: 'none',
    name: 'Normal (Tanpa Efek Foto)',
    description: 'Menampilkan gambar secara langsung tanpa transisi visual tambahan.',
  },
];

export const ANIMATION_SPEED_LIST: AnimationOptionMeta<AnimationSpeed>[] = [
  {
    id: 'cepat',
    name: 'Cepat & Responsif',
    description: 'Durasi singkat (~280ms) untuk navigasi gesit.',
  },
  {
    id: 'normal',
    name: 'Normal & Seimbang',
    description: 'Ritme standar (~480ms) yang nyaman untuk profil institusi.',
  },
  {
    id: 'lambat',
    name: 'Lambat & Sinematik',
    description: 'Transisi lembut (~700ms) dengan jeda berurutan lebih terasa.',
  },
];

export const HERO_TRANSITION_LIST: AnimationOptionMeta<HeroTransition>[] = [
  { id: 'fade', name: 'Layar Pudar', description: 'Slide lama memudar lalu slide baru muncul.' },
  { id: 'slide', name: 'Geser', description: 'Slide bergeser horizontal searah navigasi.' },
  { id: 'zoom', name: 'Zoom', description: 'Slide masuk dengan efek pembesaran halus.' },
  { id: 'flip', name: 'Balik 3D', description: 'Slide berputar 3D seperti membalik kartu.' },
  { id: 'blur', name: 'Fokus Blur', description: 'Transisi dari kabur ke tajam yang sinematik.' },
  { id: 'kenburns', name: 'Ken Burns', description: 'Zoom & geser pelan pada tiap slide (efek sinematik).' },
];
