import fs from 'node:fs';
import path from 'node:path';
import { DEFAULT_SCHOOL_DATA } from '../../src/data/seedData.ts';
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
import { normalizeSiteConfig } from '../../src/utils/animationHelpers.ts';
import { clipStr, safeUrl } from './types.ts';
import type { DatabaseRepository } from './types.ts';

interface JsonStoreDocument {
  school: SchoolDataState;
  inquiries: (PpdbInquiry & { createdAtIso?: string })[];
  adminPasswordHash: string | null;
}

export class JsonDatabaseAdapter implements DatabaseRepository {
  private readonly filePath: string;
  private state: JsonStoreDocument;

  constructor(filePath: string) {
    this.filePath = path.resolve(filePath);
    this.state = {
      school: structuredClone(DEFAULT_SCHOOL_DATA),
      inquiries: [],
      adminPasswordHash: null,
    };
  }

  async init(): Promise<void> {
    const dir = path.dirname(this.filePath);
    fs.mkdirSync(dir, { recursive: true });
    if (fs.existsSync(this.filePath)) {
      const raw = fs.readFileSync(this.filePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<JsonStoreDocument>;
      const school = parsed.school || DEFAULT_SCHOOL_DATA;
      this.state = {
        school: {
          config: normalizeSiteConfig(school.config, DEFAULT_SCHOOL_DATA.config),
          sections: Array.isArray(school.sections) ? school.sections : DEFAULT_SCHOOL_DATA.sections,
          majors: Array.isArray(school.majors) ? school.majors : DEFAULT_SCHOOL_DATA.majors,
          news: Array.isArray(school.news) ? school.news : DEFAULT_SCHOOL_DATA.news,
          videos: Array.isArray(school.videos) ? school.videos : DEFAULT_SCHOOL_DATA.videos,
          activities: Array.isArray(school.activities) ? school.activities : DEFAULT_SCHOOL_DATA.activities,
          teachers: Array.isArray(school.teachers) ? school.teachers : DEFAULT_SCHOOL_DATA.teachers,
          media: Array.isArray(school.media) ? school.media : [],
        },
        inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
        adminPasswordHash: typeof parsed.adminPasswordHash === 'string' ? parsed.adminPasswordHash : null,
      };
    } else {
      this.flush();
    }
  }

  private flush(): void {
    const dir = path.dirname(this.filePath);
    fs.mkdirSync(dir, { recursive: true });
    const tmp = `${this.filePath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(this.state, null, 2), 'utf8');
    fs.renameSync(tmp, this.filePath);
  }

  async ping(): Promise<void> {
    if (!fs.existsSync(this.filePath)) {
      this.flush();
    }
  }

  async getSchoolData(): Promise<SchoolDataState> {
    return structuredClone(this.state.school);
  }

  async saveSiteConfig(config: SiteConfig): Promise<void> {
    this.state.school.config = normalizeSiteConfig(config, DEFAULT_SCHOOL_DATA.config);
    this.flush();
  }

  async saveSections(sections: HomeSection[]): Promise<void> {
    this.state.school.sections = [...sections].sort((a, b) => a.order - b.order);
    this.flush();
  }

  async deleteSection(id: string): Promise<void> {
    this.state.school.sections = this.state.school.sections
      .filter((s) => s.id !== id)
      .map((s, idx) => ({ ...s, order: idx }));
    this.flush();
  }

  async upsertMajor(major: Major): Promise<void> {
    const clean: Major = {
      ...major,
      id: clipStr(major.id, 128),
      code: clipStr(major.code, 20),
      name: clipStr(major.name, 140),
      shortSummary: clipStr(major.shortSummary, 400),
      descriptionHtml: clipStr(major.descriptionHtml, 25000),
      imageUrl: safeUrl(major.imageUrl, 500),
      headOfProgram: clipStr(major.headOfProgram, 120),
      careerProspects: clipStr(major.careerProspects, 400),
      quota: Number(major.quota) || 36,
      order: Number(major.order) || 0,
    };
    const idx = this.state.school.majors.findIndex((m) => m.id === clean.id);
    if (idx >= 0) this.state.school.majors[idx] = clean;
    else this.state.school.majors.push(clean);
    this.state.school.majors.sort((a, b) => a.order - b.order);
    this.flush();
  }

  async deleteMajor(id: string): Promise<void> {
    this.state.school.majors = this.state.school.majors
      .filter((m) => m.id !== id)
      .map((m, idx) => ({ ...m, order: idx }));
    this.flush();
  }

  async upsertNews(item: NewsArticle): Promise<void> {
    const clean: NewsArticle = {
      ...item,
      id: clipStr(item.id, 128),
      title: clipStr(item.title, 200),
      summary: clipStr(item.summary, 500),
      contentHtml: clipStr(item.contentHtml, 50000),
      category: clipStr(item.category, 60),
      author: clipStr(item.author, 120),
      publishedDate: clipStr(item.publishedDate, 40),
      readTime: clipStr(item.readTime, 30),
      imageUrl: safeUrl(item.imageUrl, 500),
      isHeadline: Boolean(item.isHeadline),
      order: Number(item.order) || 0,
    };
    const idx = this.state.school.news.findIndex((n) => n.id === clean.id);
    if (idx >= 0) this.state.school.news[idx] = clean;
    else this.state.school.news.unshift(clean);
    this.state.school.news.sort((a, b) => a.order - b.order);
    this.flush();
  }

  async deleteNews(id: string): Promise<void> {
    this.state.school.news = this.state.school.news
      .filter((n) => n.id !== id)
      .map((n, idx) => ({ ...n, order: idx }));
    this.flush();
  }

  async upsertVideo(item: VideoItem): Promise<void> {
    const clean: VideoItem = {
      ...item,
      id: clipStr(item.id, 128),
      title: clipStr(item.title, 180),
      description: clipStr(item.description, 500),
      videoUrl: safeUrl(item.videoUrl, 500),
      thumbnailUrl: safeUrl(item.thumbnailUrl, 500),
      duration: clipStr(item.duration, 20),
      category: clipStr(item.category, 60),
      order: Number(item.order) || 0,
    };
    const idx = this.state.school.videos.findIndex((v) => v.id === clean.id);
    if (idx >= 0) this.state.school.videos[idx] = clean;
    else this.state.school.videos.push(clean);
    this.state.school.videos.sort((a, b) => a.order - b.order);
    this.flush();
  }

  async deleteVideo(id: string): Promise<void> {
    this.state.school.videos = this.state.school.videos
      .filter((v) => v.id !== id)
      .map((v, idx) => ({ ...v, order: idx }));
    this.flush();
  }

  async upsertActivity(item: ActivityItem): Promise<void> {
    const clean: ActivityItem = {
      ...item,
      id: clipStr(item.id, 128),
      name: clipStr(item.name, 140),
      category: clipStr(item.category, 60),
      schedule: clipStr(item.schedule, 120),
      advisor: clipStr(item.advisor, 120),
      descriptionHtml: clipStr(item.descriptionHtml, 20000),
      imageUrl: safeUrl(item.imageUrl, 500),
      achievement: clipStr(item.achievement, 200),
      order: Number(item.order) || 0,
    };
    const idx = this.state.school.activities.findIndex((a) => a.id === clean.id);
    if (idx >= 0) this.state.school.activities[idx] = clean;
    else this.state.school.activities.push(clean);
    this.state.school.activities.sort((a, b) => a.order - b.order);
    this.flush();
  }

  async deleteActivity(id: string): Promise<void> {
    this.state.school.activities = this.state.school.activities
      .filter((a) => a.id !== id)
      .map((a, idx) => ({ ...a, order: idx }));
    this.flush();
  }

  async upsertTeacher(item: Teacher): Promise<void> {
    const clean: Teacher = {
      ...item,
      id: clipStr(item.id, 128),
      name: clipStr(item.name, 140),
      role: clipStr(item.role, 120),
      subject: clipStr(item.subject, 140),
      education: clipStr(item.education, 120),
      photoUrl: safeUrl(item.photoUrl, 500),
      isStaff: Boolean(item.isStaff),
      order: Number(item.order) || 0,
    };
    const idx = this.state.school.teachers.findIndex((t) => t.id === clean.id);
    if (idx >= 0) this.state.school.teachers[idx] = clean;
    else this.state.school.teachers.push(clean);
    this.state.school.teachers.sort((a, b) => a.order - b.order);
    this.flush();
  }

  async deleteTeacher(id: string): Promise<void> {
    this.state.school.teachers = this.state.school.teachers
      .filter((t) => t.id !== id)
      .map((t, idx) => ({ ...t, order: idx }));
    this.flush();
  }

  async upsertMedia(item: MediaItem): Promise<void> {
    const clean: MediaItem = {
      ...item,
      id: clipStr(item.id, 128),
      name: clipStr(item.name, 160),
      url: safeUrl(item.url, 2000),
      storagePath: clipStr(item.storagePath, 500),
      mimeType: clipStr(item.mimeType, 120),
      sizeBytes: Math.max(0, Number(item.sizeBytes) || 0),
      createdAt: item.createdAt || new Date().toLocaleDateString('id-ID'),
    };
    const idx = this.state.school.media.findIndex((m) => m.id === clean.id);
    if (idx >= 0) this.state.school.media[idx] = clean;
    else this.state.school.media.unshift(clean);
    this.flush();
  }

  async deleteMedia(id: string): Promise<void> {
    this.state.school.media = this.state.school.media.filter((m) => m.id !== id);
    this.flush();
  }

  async createInquiry(
    input: Omit<PpdbInquiry, 'id' | 'status' | 'createdAt'>
  ): Promise<PpdbInquiry> {
    const entry: PpdbInquiry & { createdAtIso?: string } = {
      id: `inq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
      ownerUid: clipStr(input.ownerUid || '', 128),
      studentName: clipStr(input.studentName, 120),
      email: clipStr(input.email, 120),
      phone: clipStr(input.phone, 30),
      targetMajor: clipStr(input.targetMajor, 120),
      message: clipStr(input.message, 1000),
      status: 'baru',
      createdAt: new Date().toLocaleDateString('id-ID'),
      createdAtIso: new Date().toISOString(),
    };
    this.state.inquiries.unshift(entry);
    this.flush();
    return entry;
  }

  async listInquiries(): Promise<PpdbInquiry[]> {
    return this.state.inquiries.slice(0, 100);
  }

  async updateInquiryStatus(id: string, status: PpdbInquiry['status']): Promise<void> {
    const item = this.state.inquiries.find((i) => i.id === id);
    if (item) {
      item.status = status;
      this.flush();
    }
  }

  async deleteInquiry(id: string): Promise<void> {
    this.state.inquiries = this.state.inquiries.filter((i) => i.id !== id);
    this.flush();
  }

  async seedAll(data: SchoolDataState): Promise<void> {
    this.state.school = {
      config: normalizeSiteConfig(data.config, DEFAULT_SCHOOL_DATA.config),
      sections: [...data.sections],
      majors: [...data.majors],
      news: [...data.news],
      videos: [...data.videos],
      activities: [...data.activities],
      teachers: Array.isArray(data.teachers) ? [...data.teachers] : [],
      media: Array.isArray(data.media) ? [...data.media] : [],
    };
    this.flush();
  }

  async getAdminPasswordHash(): Promise<string | null> {
    return this.state.adminPasswordHash;
  }

  async setAdminPasswordHash(hash: string): Promise<void> {
    this.state.adminPasswordHash = hash;
    this.flush();
  }

  async close(): Promise<void> {
    // Nothing to close
  }
}
