import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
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

export class SqliteDatabaseAdapter implements DatabaseRepository {
  private readonly dbPath: string;
  private db: DatabaseSync | null = null;

  constructor(dbPath: string) {
    this.dbPath = path.resolve(dbPath);
  }

  private getConn(): DatabaseSync {
    if (!this.db) {
      throw new Error('SQLite connection is not initialized.');
    }
    return this.db;
  }

  async init(): Promise<void> {
    fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    this.db = new DatabaseSync(this.dbPath);
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS site_config (
        id TEXT PRIMARY KEY,
        payload TEXT NOT NULL,
        updated_at INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS sections (
        id TEXT PRIMARY KEY,
        kind TEXT NOT NULL,
        title TEXT NOT NULL,
        subtitle TEXT NOT NULL,
        visible INTEGER NOT NULL,
        sort_order INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS majors (
        id TEXT PRIMARY KEY,
        code TEXT NOT NULL,
        name TEXT NOT NULL,
        short_summary TEXT NOT NULL,
        description_html TEXT NOT NULL,
        image_url TEXT NOT NULL,
        head_of_program TEXT NOT NULL,
        career_prospects TEXT NOT NULL,
        quota INTEGER NOT NULL,
        sort_order INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS news (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        summary TEXT NOT NULL,
        content_html TEXT NOT NULL,
        category TEXT NOT NULL,
        author TEXT NOT NULL,
        published_date TEXT NOT NULL,
        read_time TEXT NOT NULL,
        image_url TEXT NOT NULL,
        is_headline INTEGER NOT NULL,
        sort_order INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS videos (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        video_url TEXT NOT NULL,
        thumbnail_url TEXT NOT NULL,
        duration TEXT NOT NULL,
        category TEXT NOT NULL,
        sort_order INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS activities (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        schedule TEXT NOT NULL,
        advisor TEXT NOT NULL,
        description_html TEXT NOT NULL,
        image_url TEXT NOT NULL,
        achievement TEXT NOT NULL,
        sort_order INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS teachers (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        subject TEXT NOT NULL,
        education TEXT NOT NULL,
        photo_url TEXT NOT NULL,
        is_staff INTEGER NOT NULL,
        sort_order INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS media (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        kind TEXT NOT NULL,
        url TEXT NOT NULL,
        storage_path TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        size_bytes INTEGER NOT NULL,
        created_at TEXT NOT NULL,
        created_ts INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS inquiries (
        id TEXT PRIMARY KEY,
        owner_uid TEXT NOT NULL,
        student_name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        target_major TEXT NOT NULL,
        message TEXT NOT NULL,
        status TEXT NOT NULL,
        created_at TEXT NOT NULL,
        created_ts INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS app_secrets (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);

    const existing = this.db
      .prepare('SELECT id FROM site_config WHERE id = ?')
      .get('main') as { id?: string } | undefined;

    if (!existing) {
      await this.seedAll(DEFAULT_SCHOOL_DATA);
    }
  }

  async ping(): Promise<void> {
    this.getConn().prepare('SELECT 1 AS ok').get();
  }

  async getSchoolData(): Promise<SchoolDataState> {
    const db = this.getConn();
    const cfgRow = db
      .prepare('SELECT payload FROM site_config WHERE id = ?')
      .get('main') as { payload?: string } | undefined;

    const config = cfgRow?.payload
      ? normalizeSiteConfig(
          JSON.parse(cfgRow.payload) as Partial<SiteConfig>,
          DEFAULT_SCHOOL_DATA.config
        )
      : DEFAULT_SCHOOL_DATA.config;

    const sectionRows = db
      .prepare('SELECT * FROM sections ORDER BY sort_order ASC')
      .all() as Record<string, unknown>[];
    const sections: HomeSection[] = sectionRows.map((r) => ({
      id: String(r.id),
      kind: String(r.kind) as HomeSection['kind'],
      title: String(r.title),
      subtitle: String(r.subtitle),
      visible: Boolean(r.visible),
      order: Number(r.sort_order),
    }));

    const majorRows = db
      .prepare('SELECT * FROM majors ORDER BY sort_order ASC')
      .all() as Record<string, unknown>[];
    const majors: Major[] = majorRows.map((r) => ({
      id: String(r.id),
      code: String(r.code),
      name: String(r.name),
      shortSummary: String(r.short_summary),
      descriptionHtml: String(r.description_html),
      imageUrl: String(r.image_url),
      headOfProgram: String(r.head_of_program),
      careerProspects: String(r.career_prospects),
      quota: Number(r.quota),
      order: Number(r.sort_order),
    }));

    const newsRows = db
      .prepare('SELECT * FROM news ORDER BY sort_order ASC')
      .all() as Record<string, unknown>[];
    const news: NewsArticle[] = newsRows.map((r) => ({
      id: String(r.id),
      title: String(r.title),
      summary: String(r.summary),
      contentHtml: String(r.content_html),
      category: String(r.category),
      author: String(r.author),
      publishedDate: String(r.published_date),
      readTime: String(r.read_time),
      imageUrl: String(r.image_url),
      isHeadline: Boolean(r.is_headline),
      order: Number(r.sort_order),
    }));

    const videoRows = db
      .prepare('SELECT * FROM videos ORDER BY sort_order ASC')
      .all() as Record<string, unknown>[];
    const videos: VideoItem[] = videoRows.map((r) => ({
      id: String(r.id),
      title: String(r.title),
      description: String(r.description),
      videoUrl: String(r.video_url),
      thumbnailUrl: String(r.thumbnail_url),
      duration: String(r.duration),
      category: String(r.category),
      order: Number(r.sort_order),
    }));

    const activityRows = db
      .prepare('SELECT * FROM activities ORDER BY sort_order ASC')
      .all() as Record<string, unknown>[];
    const teacherRows = db
      .prepare('SELECT * FROM teachers ORDER BY sort_order ASC')
      .all() as Record<string, unknown>[];
    const activities: ActivityItem[] = activityRows.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      category: String(r.category),
      schedule: String(r.schedule),
      advisor: String(r.advisor),
      descriptionHtml: String(r.description_html),
      imageUrl: String(r.image_url),
      achievement: String(r.achievement),
      order: Number(r.sort_order),
    }));

    const teachers: Teacher[] = teacherRows.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      role: String(r.role),
      subject: String(r.subject),
      education: String(r.education),
      photoUrl: String(r.photo_url),
      isStaff: Boolean(r.is_staff),
      order: Number(r.sort_order),
    }));

    const mediaRows = db
      .prepare('SELECT * FROM media ORDER BY created_ts DESC')
      .all() as Record<string, unknown>[];
    const media: MediaItem[] = mediaRows.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      kind: String(r.kind) as MediaItem['kind'],
      url: String(r.url),
      storagePath: String(r.storage_path),
      mimeType: String(r.mime_type),
      sizeBytes: Number(r.size_bytes),
      createdAt: String(r.created_at),
    }));

    return {
      config,
      sections,
      majors,
      news,
      videos,
      activities,
      teachers,
      media,
    };
  }

  async saveSiteConfig(config: SiteConfig): Promise<void> {
    const clean = normalizeSiteConfig(config, DEFAULT_SCHOOL_DATA.config);
    this.getConn()
      .prepare(
        `INSERT INTO site_config (id, payload, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at`
      )
      .run('main', JSON.stringify(clean), Date.now());
  }

  async saveSections(sections: HomeSection[]): Promise<void> {
    const db = this.getConn();
    const stmt = db.prepare(
      `INSERT INTO sections (id, kind, title, subtitle, visible, sort_order)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         kind = excluded.kind,
         title = excluded.title,
         subtitle = excluded.subtitle,
         visible = excluded.visible,
         sort_order = excluded.sort_order`
    );
    db.exec('BEGIN');
    try {
      for (const sec of sections) {
        stmt.run(
          clipStr(sec.id, 128),
          clipStr(sec.kind, 40),
          clipStr(sec.title, 140),
          clipStr(sec.subtitle, 300),
          sec.visible ? 1 : 0,
          Number(sec.order) || 0
        );
      }
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  async deleteSection(id: string): Promise<void> {
    this.getConn().prepare('DELETE FROM sections WHERE id = ?').run(id);
  }

  async upsertMajor(major: Major): Promise<void> {
    this.getConn()
      .prepare(
        `INSERT INTO majors (id, code, name, short_summary, description_html, image_url, head_of_program, career_prospects, quota, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           code = excluded.code,
           name = excluded.name,
           short_summary = excluded.short_summary,
           description_html = excluded.description_html,
           image_url = excluded.image_url,
           head_of_program = excluded.head_of_program,
           career_prospects = excluded.career_prospects,
           quota = excluded.quota,
           sort_order = excluded.sort_order`
      )
      .run(
        clipStr(major.id, 128),
        clipStr(major.code, 20),
        clipStr(major.name, 140),
        clipStr(major.shortSummary, 400),
        clipStr(major.descriptionHtml, 25000),
        safeUrl(major.imageUrl, 500),
        clipStr(major.headOfProgram, 120),
        clipStr(major.careerProspects, 400),
        Number(major.quota) || 36,
        Number(major.order) || 0
      );
  }

  async deleteMajor(id: string): Promise<void> {
    this.getConn().prepare('DELETE FROM majors WHERE id = ?').run(id);
  }

  async upsertNews(item: NewsArticle): Promise<void> {
    this.getConn()
      .prepare(
        `INSERT INTO news (id, title, summary, content_html, category, author, published_date, read_time, image_url, is_headline, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           title = excluded.title,
           summary = excluded.summary,
           content_html = excluded.content_html,
           category = excluded.category,
           author = excluded.author,
           published_date = excluded.published_date,
           read_time = excluded.read_time,
           image_url = excluded.image_url,
           is_headline = excluded.is_headline,
           sort_order = excluded.sort_order`
      )
      .run(
        clipStr(item.id, 128),
        clipStr(item.title, 200),
        clipStr(item.summary, 500),
        clipStr(item.contentHtml, 50000),
        clipStr(item.category, 60),
        clipStr(item.author, 120),
        clipStr(item.publishedDate, 40),
        clipStr(item.readTime, 30),
        safeUrl(item.imageUrl, 500),
        item.isHeadline ? 1 : 0,
        Number(item.order) || 0
      );
  }

  async deleteNews(id: string): Promise<void> {
    this.getConn().prepare('DELETE FROM news WHERE id = ?').run(id);
  }

  async upsertVideo(item: VideoItem): Promise<void> {
    this.getConn()
      .prepare(
        `INSERT INTO videos (id, title, description, video_url, thumbnail_url, duration, category, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           title = excluded.title,
           description = excluded.description,
           video_url = excluded.video_url,
           thumbnail_url = excluded.thumbnail_url,
           duration = excluded.duration,
           category = excluded.category,
           sort_order = excluded.sort_order`
      )
      .run(
        clipStr(item.id, 128),
        clipStr(item.title, 180),
        clipStr(item.description, 500),
        safeUrl(item.videoUrl, 500),
        safeUrl(item.thumbnailUrl, 500),
        clipStr(item.duration, 20),
        clipStr(item.category, 60),
        Number(item.order) || 0
      );
  }

  async deleteVideo(id: string): Promise<void> {
    this.getConn().prepare('DELETE FROM videos WHERE id = ?').run(id);
  }

  async upsertActivity(item: ActivityItem): Promise<void> {
    this.getConn()
      .prepare(
        `INSERT INTO activities (id, name, category, schedule, advisor, description_html, image_url, achievement, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           name = excluded.name,
           category = excluded.category,
           schedule = excluded.schedule,
           advisor = excluded.advisor,
           description_html = excluded.description_html,
           image_url = excluded.image_url,
           achievement = excluded.achievement,
           sort_order = excluded.sort_order`
      )
      .run(
        clipStr(item.id, 128),
        clipStr(item.name, 140),
        clipStr(item.category, 60),
        clipStr(item.schedule, 120),
        clipStr(item.advisor, 120),
        clipStr(item.descriptionHtml, 20000),
        safeUrl(item.imageUrl, 500),
        clipStr(item.achievement, 200),
        Number(item.order) || 0
      );
  }

  async deleteActivity(id: string): Promise<void> {
    this.getConn().prepare('DELETE FROM activities WHERE id = ?').run(id);
  }

  async upsertTeacher(item: Teacher): Promise<void> {
    this.getConn()
      .prepare(
        `INSERT INTO teachers (id, name, role, subject, education, photo_url, is_staff, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           name = excluded.name,
           role = excluded.role,
           subject = excluded.subject,
           education = excluded.education,
           photo_url = excluded.photo_url,
           is_staff = excluded.is_staff,
           sort_order = excluded.sort_order`
      )
      .run(
        clipStr(item.id, 128),
        clipStr(item.name, 140),
        clipStr(item.role, 120),
        clipStr(item.subject, 140),
        clipStr(item.education, 120),
        safeUrl(item.photoUrl, 500),
        item.isStaff ? 1 : 0,
        Number(item.order) || 0
      );
  }

  async deleteTeacher(id: string): Promise<void> {
    this.getConn().prepare('DELETE FROM teachers WHERE id = ?').run(id);
  }

  async upsertMedia(item: MediaItem): Promise<void> {
    this.getConn()
      .prepare(
        `INSERT INTO media (id, name, kind, url, storage_path, mime_type, size_bytes, created_at, created_ts)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           name = excluded.name,
           kind = excluded.kind,
           url = excluded.url,
           storage_path = excluded.storage_path,
           mime_type = excluded.mime_type,
           size_bytes = excluded.size_bytes`
      )
      .run(
        clipStr(item.id, 128),
        clipStr(item.name, 160),
        clipStr(item.kind, 20),
        safeUrl(item.url, 2000),
        clipStr(item.storagePath, 500),
        clipStr(item.mimeType, 120),
        Math.max(0, Number(item.sizeBytes) || 0),
        item.createdAt || new Date().toLocaleDateString('id-ID'),
        Date.now()
      );
  }

  async deleteMedia(id: string): Promise<void> {
    this.getConn().prepare('DELETE FROM media WHERE id = ?').run(id);
  }

  async createInquiry(
    input: Omit<PpdbInquiry, 'id' | 'status' | 'createdAt'>
  ): Promise<PpdbInquiry> {
    const entry: PpdbInquiry = {
      id: `inq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
      ownerUid: clipStr(input.ownerUid || '', 128),
      studentName: clipStr(input.studentName, 120),
      email: clipStr(input.email, 120),
      phone: clipStr(input.phone, 30),
      targetMajor: clipStr(input.targetMajor, 120),
      message: clipStr(input.message, 1000),
      status: 'baru',
      createdAt: new Date().toLocaleDateString('id-ID'),
    };
    this.getConn()
      .prepare(
        `INSERT INTO inquiries (id, owner_uid, student_name, email, phone, target_major, message, status, created_at, created_ts)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        entry.id,
        entry.ownerUid || '',
        entry.studentName,
        entry.email,
        entry.phone,
        entry.targetMajor,
        entry.message,
        entry.status,
        entry.createdAt || '',
        Date.now()
      );
    return entry;
  }

  async listInquiries(): Promise<PpdbInquiry[]> {
    const rows = this.getConn()
      .prepare('SELECT * FROM inquiries ORDER BY created_ts DESC LIMIT 100')
      .all() as Record<string, unknown>[];
    return rows.map((r) => ({
      id: String(r.id),
      ownerUid: String(r.owner_uid || ''),
      studentName: String(r.student_name),
      email: String(r.email),
      phone: String(r.phone),
      targetMajor: String(r.target_major),
      message: String(r.message),
      status: (String(r.status) as PpdbInquiry['status']) || 'baru',
      createdAt: String(r.created_at),
    }));
  }

  async updateInquiryStatus(id: string, status: PpdbInquiry['status']): Promise<void> {
    this.getConn()
      .prepare('UPDATE inquiries SET status = ? WHERE id = ?')
      .run(status, id);
  }

  async deleteInquiry(id: string): Promise<void> {
    this.getConn().prepare('DELETE FROM inquiries WHERE id = ?').run(id);
  }

  async seedAll(data: SchoolDataState): Promise<void> {
    await this.saveSiteConfig(data.config);
    await this.saveSections(data.sections);
    for (const m of data.majors) await this.upsertMajor(m);
    for (const n of data.news) await this.upsertNews(n);
    for (const v of data.videos) await this.upsertVideo(v);
    for (const a of data.activities) await this.upsertActivity(a);
    for (const t of data.teachers || []) await this.upsertTeacher(t);
    for (const med of data.media || []) await this.upsertMedia(med);
  }

  async getAdminPasswordHash(): Promise<string | null> {
    const row = this.getConn()
      .prepare('SELECT value FROM app_secrets WHERE key = ?')
      .get('admin_password_hash') as { value?: string } | undefined;
    return row?.value || null;
  }

  async setAdminPasswordHash(hash: string): Promise<void> {
    this.getConn()
      .prepare(
        `INSERT INTO app_secrets (key, value) VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`
      )
      .run('admin_password_hash', hash);
  }

  async close(): Promise<void> {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }
}
