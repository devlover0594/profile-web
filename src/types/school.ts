export type ThemeConcept =
  | 'parallax'
  | 'minimalist'
  | 'bento'
  | 'glassmorphism'
  | 'neumorphism'
  | 'neo-brutalism'
  | 'dark-mode'
  | 'retro-y2k';

export type LayoutStyle =
  | 'hero-featured'
  | 'split-screen'
  | 'grid-cards'
  | 'asymmetrical'
  | 'horizontal-infinite';

export type LoadingEffect =
  | 'none'
  | 'preloader-spinner'
  | 'skeleton-screen'
  | 'progress-bar'
  | 'curtain-reveal';

export type EntranceEffect =
  | 'none'
  | 'fade-in'
  | 'slide-up'
  | 'slide-in'
  | 'zoom-in'
  | 'blur-reveal';

export type HeroImageEffect =
  | 'none'
  | 'blur-up'
  | 'ken-burns'
  | 'zoom-reveal'
  | 'crossfade';

export type AnimationSpeed = 'cepat' | 'normal' | 'lambat';

export type BackgroundStyle = 'theme' | 'gradient' | 'mesh' | 'pattern' | 'image';

export type TeachersLayout = 'grid' | 'carousel' | 'coverflow' | 'preview' | 'list';

export type CardLayout = 'grid' | 'carousel' | 'coverflow' | 'spotlight' | 'list';

export type HeroTransition = 'fade' | 'slide' | 'zoom' | 'flip' | 'blur' | 'kenburns';

export type SectionKind =
  | 'hero'
  | 'profile'
  | 'majors'
  | 'news'
  | 'videos'
  | 'activities'
  | 'teachers'
  | 'contact';

export interface SiteConfig {
  schoolName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  npsn: string;
  accreditation: string;
  foundedYear: string;
  principalName: string;
  principalMessageHtml: string;
  visionHtml: string;
  missionHtml: string;
  address: string;
  phone: string;
  email: string;
  operatingHours: string;
  ppdbStatus: string;
  statStudents: string;
  statEmployment: string;
  statPartners: string;
  statMajorsCount: string;
  themeConcept: ThemeConcept;
  layoutStyle: LayoutStyle;
  animLoadingEffect: LoadingEffect;
  animEntranceEffect: EntranceEffect;
  animHeroImageEffect: HeroImageEffect;
  animSpeed: AnimationSpeed;
  animStaggerEnabled: boolean;
  animScrollTriggerEnabled: boolean;
  animCounterEnabled: boolean;
  animHoverLiftEnabled: boolean;
  animScrollProgressEnabled: boolean;
  bgStyle: BackgroundStyle;
  bgPreset: string;
  bgImageUrl: string;
  bgImageOpacity: number;
  bgAnimated: boolean;
  bgColorFrom: string;
  bgColorTo: string;
  bgColorAccent: string;
  bgGradientAngle: number;
  teachersLayout: TeachersLayout;
  majorsLayout: CardLayout;
  newsLayout: CardLayout;
  videosLayout: CardLayout;
  activitiesLayout: CardLayout;
  heroSlides: string[];
  heroAutoplay: boolean;
  heroInterval: number;
  heroShowArrows: boolean;
  heroShowDots: boolean;
  heroTransition: HeroTransition;
}

export interface HomeSection {
  id: string;
  kind: SectionKind;
  title: string;
  subtitle: string;
  visible: boolean;
  order: number;
}

export interface Major {
  id: string;
  code: string;
  name: string;
  shortSummary: string;
  descriptionHtml: string;
  imageUrl: string;
  headOfProgram: string;
  careerProspects: string;
  quota: number;
  order: number;
}

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  contentHtml: string;
  category: string;
  author: string;
  publishedDate: string;
  readTime: string;
  imageUrl: string;
  isHeadline: boolean;
  order: number;
}

export interface VideoItem {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: string;
  category: string;
  order: number;
}

export interface ActivityItem {
  id: string;
  name: string;
  category: string;
  schedule: string;
  advisor: string;
  descriptionHtml: string;
  imageUrl: string;
  achievement: string;
  order: number;
}

export interface Teacher {
  id: string;
  name: string;
  role: string;
  subject: string;
  education: string;
  photoUrl: string;
  isStaff: boolean;
  order: number;
}

export type AccountType = 'calon-siswa' | 'orang-tua' | 'alumni' | 'umum';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoUrl: string;
  accountType: AccountType;
  preferredMajor: string;
  savedMajorIds: string[];
  savedNewsIds: string[];
  createdAt?: string;
}

export interface PpdbInquiry {
  id: string;
  ownerUid?: string;
  studentName: string;
  email: string;
  phone: string;
  targetMajor: string;
  message: string;
  status: 'baru' | 'diproses' | 'selesai';
  createdAt?: string;
}

export type MediaKind = 'image' | 'video' | 'document';

export interface MediaItem {
  id: string;
  name: string;
  kind: MediaKind;
  url: string;
  storagePath: string;
  mimeType: string;
  sizeBytes: number;
  createdAt?: string;
}

export interface SchoolDataState {
  config: SiteConfig;
  sections: HomeSection[];
  majors: Major[];
  news: NewsArticle[];
  videos: VideoItem[];
  activities: ActivityItem[];
  teachers: Teacher[];
  media: MediaItem[];
}

export type DatabaseDriver =
  | 'firestore'
  | 'sqlite'
  | 'postgres'
  | 'mysql'
  | 'json';

export type ServerDbDriver = 'sqlite' | 'postgres' | 'mysql' | 'json';

export interface DatabaseOptionMeta {
  id: DatabaseDriver;
  name: string;
  description: string;
  requiresExternalServer: boolean;
  configured: boolean;
}

export interface DatabaseStatusInfo {
  driver: DatabaseDriver;
  serverDriver: ServerDbDriver;
  storageMode: 'firebase-storage' | 'local-uploads';
  connectionTarget: string;
  authMode: 'firebase-auth' | 'server-password';
  adminConfigured: boolean;
  needsAdminClaim: boolean;
  hasEnvPassword: boolean;
  supportsLocalUploads: boolean;
  availableDrivers: DatabaseOptionMeta[];
}

