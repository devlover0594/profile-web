import type {
  ActivityItem,
  HomeSection,
  Major,
  MediaItem,
  NewsArticle,
  PpdbInquiry,
  SchoolDataState,
  SiteConfig,
  Teacher,
  VideoItem,
} from '../../src/types/school.ts';

export interface DatabaseRepository {
  init(): Promise<void>;
  ping(): Promise<void>;
  getSchoolData(): Promise<SchoolDataState>;
  saveSiteConfig(config: SiteConfig): Promise<void>;
  saveSections(sections: HomeSection[]): Promise<void>;
  deleteSection(id: string): Promise<void>;
  upsertMajor(major: Major): Promise<void>;
  deleteMajor(id: string): Promise<void>;
  upsertNews(item: NewsArticle): Promise<void>;
  deleteNews(id: string): Promise<void>;
  upsertVideo(item: VideoItem): Promise<void>;
  deleteVideo(id: string): Promise<void>;
  upsertActivity(item: ActivityItem): Promise<void>;
  deleteActivity(id: string): Promise<void>;
  upsertTeacher(item: Teacher): Promise<void>;
  deleteTeacher(id: string): Promise<void>;
  upsertMedia(item: MediaItem): Promise<void>;
  deleteMedia(id: string): Promise<void>;
  createInquiry(input: Omit<PpdbInquiry, 'id' | 'status' | 'createdAt'>): Promise<PpdbInquiry>;
  listInquiries(): Promise<PpdbInquiry[]>;
  updateInquiryStatus(id: string, status: PpdbInquiry['status']): Promise<void>;
  deleteInquiry(id: string): Promise<void>;
  seedAll(data: SchoolDataState): Promise<void>;
  getAdminPasswordHash(): Promise<string | null>;
  setAdminPasswordHash(hash: string): Promise<void>;
  close(): Promise<void>;
}

export function clipStr(value: unknown, maxLen: number): string {
  return String(value ?? '').trim().slice(0, maxLen);
}

export function safeUrl(value: unknown, maxLen = 2000): string {
  const s = clipStr(value, maxLen);
  if (!s) return '';
  if (/^\s*javascript:/i.test(s)) return '';
  return s;
}
