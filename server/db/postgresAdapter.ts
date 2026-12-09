import pg from 'pg';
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

const { Pool } = pg;

export class PostgresDatabaseAdapter implements DatabaseRepository {
  private readonly connectionString: string;
  private pool: pg.Pool | null = null;

  constructor(connectionString: string) {
    this.connectionString = connectionString;
  }

  private getPool(): pg.Pool {
    if (!this.pool) {
      throw new Error('PostgreSQL pool is not initialized.');
    }
    return this.pool;
  }

  async init(): Promise<void> {
    this.pool = new Pool({
      connectionString: this.connectionString,
      connectionTimeoutMillis: 8000,
    });

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS site_config (
        id TEXT PRIMARY KEY,
        payload JSONB NOT NULL,
        updated_at BIGINT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS sections (
        id TEXT PRIMARY KEY,
        kind TEXT NOT NULL,
        title TEXT NOT NULL,
        subtitle TEXT NOT NULL,
        visible BOOLEAN NOT NULL,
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
        is_headline BOOLEAN NOT NULL,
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
        is_staff BOOLEAN NOT NULL,
        sort_order INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS media (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        kind TEXT NOT NULL,
        url TEXT NOT NULL,
        storage_path TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        size_bytes BIGINT NOT NULL,
        created_at TEXT NOT NULL,
        created_ts BIGINT NOT NULL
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
        created_ts BIGINT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS app_secrets (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);

    const existing = await this.pool.query(
      'SELECT id FROM site_config WHERE id = $1',
      ['main']
    );
    if (existing.rowCount === 0) {
      await this.seedAll(DEFAULT_SCHOOL_DATA);
    }
  }

  async ping(): Promise<void> {
    await this.getPool().query('SELECT 1');
  }

  async getSchoolData(): Promise<SchoolDataState> {
    const pool = this.getPool();
    const cfgRes = await pool.query('SELECT payload FROM site_config WHERE id = $1', [
      'main',
    ]);
    const rawCfg = cfgRes.rows[0]?.payload as Partial<SiteConfig> | undefined;
    const config = rawCfg
      ? normalizeSiteConfig(rawCfg, DEFAULT_SCHOOL_DATA.config)
      : DEFAULT_SCHOOL_DATA.config;

    const [secRes, majRes, newsRes, vidRes, actRes, teachRes, medRes] = await Promise.all([
      pool.query('SELECT * FROM sections ORDER BY sort_order ASC'),
      pool.query('SELECT * FROM majors ORDER BY sort_order ASC'),
      pool.query('SELECT * FROM news ORDER BY sort_order ASC'),
      pool.query('SELECT * FROM videos ORDER BY sort_order ASC'),
      pool.query('SELECT * FROM activities ORDER BY sort_order ASC'),
      pool.query('SELECT * FROM teachers ORDER BY sort_order ASC'),
      pool.query('SELECT * FROM media ORDER BY created_ts DESC'),
    ]);

    return {
      config,
      sections: secRes.rows.map((r) => ({
        id: String(r.id),
        kind: String(r.kind) as HomeSection['kind'],
        title: String(r.title),
        subtitle: String(r.subtitle),
        visible: Boolean(r.visible),
        order: Number(r.sort_order),
      })),
      majors: majRes.rows.map((r) => ({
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
      })),
      news: newsRes.rows.map((r) => ({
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
      })),
      videos: vidRes.rows.map((r) => ({
        id: String(r.id),
        title: String(r.title),
        description: String(r.description),
        videoUrl: String(r.video_url),
        thumbnailUrl: String(r.thumbnail_url),
        duration: String(r.duration),
        category: String(r.category),
        order: Number(r.sort_order),
      })),
      activities: actRes.rows.map((r) => ({
        id: String(r.id),
        name: String(r.name),
        category: String(r.category),
        schedule: String(r.schedule),
        advisor: String(r.advisor),
        descriptionHtml: String(r.description_html),
        imageUrl: String(r.image_url),
        achievement: String(r.achievement),
        order: Number(r.sort_order),
      })),
      teachers: teachRes.rows.map((r) => ({
        id: String(r.id),
        name: String(r.name),
        role: String(r.role),
        subject: String(r.subject),
        education: String(r.education),
        photoUrl: String(r.photo_url),
        isStaff: Boolean(r.is_staff),
        order: Number(r.sort_order),
      })),
      media: medRes.rows.map((r) => ({
        id: String(r.id),
        name: String(r.name),
        kind: String(r.kind) as MediaItem['kind'],
        url: String(r.url),
        storagePath: String(r.storage_path),
        mimeType: String(r.mime_type),
        sizeBytes: Number(r.size_bytes),
        createdAt: String(r.created_at),
      })),
    };
  }

  async saveSiteConfig(config: SiteConfig): Promise<void> {
    const clean = normalizeSiteConfig(config, DEFAULT_SCHOOL_DATA.config);
    await this.getPool().query(
      `INSERT INTO site_config (id, payload, updated_at)
       VALUES ($1, $2::jsonb, $3)
       ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = EXCLUDED.updated_at`,
      ['main', JSON.stringify(clean), Date.now()]
    );
  }

  async saveSections(sections: HomeSection[]): Promise<void> {
    const client = await this.getPool().connect();
    try {
      await client.query('BEGIN');
      for (const sec of sections) {
        await client.query(
          `INSERT INTO sections (id, kind, title, subtitle, visible, sort_order)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (id) DO UPDATE SET
             kind = EXCLUDED.kind,
             title = EXCLUDED.title,
             subtitle = EXCLUDED.subtitle,
             visible = EXCLUDED.visible,
             sort_order = EXCLUDED.sort_order`,
          [
            clipStr(sec.id, 128),
            clipStr(sec.kind, 40),
            clipStr(sec.title, 140),
            clipStr(sec.subtitle, 300),
            Boolean(sec.visible),
            Number(sec.order) || 0,
          ]
        );
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async deleteSection(id: string): Promise<void> {
    await this.getPool().query('DELETE FROM sections WHERE id = $1', [id]);
  }

  async upsertMajor(major: Major): Promise<void> {
    await this.getPool().query(
      `INSERT INTO majors (id, code, name, short_summary, description_html, image_url, head_of_program, career_prospects, quota, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT (id) DO UPDATE SET
         code = EXCLUDED.code,
         name = EXCLUDED.name,
         short_summary = EXCLUDED.short_summary,
         description_html = EXCLUDED.description_html,
         image_url = EXCLUDED.image_url,
         head_of_program = EXCLUDED.head_of_program,
         career_prospects = EXCLUDED.career_prospects,
         quota = EXCLUDED.quota,
         sort_order = EXCLUDED.sort_order`,
      [
        clipStr(major.id, 128),
        clipStr(major.code, 20),
        clipStr(major.name, 140),
        clipStr(major.shortSummary, 400),
        clipStr(major.descriptionHtml, 25000),
        safeUrl(major.imageUrl, 500),
        clipStr(major.headOfProgram, 120),
        clipStr(major.careerProspects, 400),
        Number(major.quota) || 36,
        Number(major.order) || 0,
      ]
    );
  }

  async deleteMajor(id: string): Promise<void> {
    await this.getPool().query('DELETE FROM majors WHERE id = $1', [id]);
  }

  async upsertNews(item: NewsArticle): Promise<void> {
    await this.getPool().query(
      `INSERT INTO news (id, title, summary, content_html, category, author, published_date, read_time, image_url, is_headline, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       ON CONFLICT (id) DO UPDATE SET
         title = EXCLUDED.title,
         summary = EXCLUDED.summary,
         content_html = EXCLUDED.content_html,
         category = EXCLUDED.category,
         author = EXCLUDED.author,
         published_date = EXCLUDED.published_date,
         read_time = EXCLUDED.read_time,
         image_url = EXCLUDED.image_url,
         is_headline = EXCLUDED.is_headline,
         sort_order = EXCLUDED.sort_order`,
      [
        clipStr(item.id, 128),
        clipStr(item.title, 200),
        clipStr(item.summary, 500),
        clipStr(item.contentHtml, 50000),
        clipStr(item.category, 60),
        clipStr(item.author, 120),
        clipStr(item.publishedDate, 40),
        clipStr(item.readTime, 30),
        safeUrl(item.imageUrl, 500),
        Boolean(item.isHeadline),
        Number(item.order) || 0,
      ]
    );
  }

  async deleteNews(id: string): Promise<void> {
    await this.getPool().query('DELETE FROM news WHERE id = $1', [id]);
  }

  async upsertVideo(item: VideoItem): Promise<void> {
    await this.getPool().query(
      `INSERT INTO videos (id, title, description, video_url, thumbnail_url, duration, category, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (id) DO UPDATE SET
         title = EXCLUDED.title,
         description = EXCLUDED.description,
         video_url = EXCLUDED.video_url,
         thumbnail_url = EXCLUDED.thumbnail_url,
         duration = EXCLUDED.duration,
         category = EXCLUDED.category,
         sort_order = EXCLUDED.sort_order`,
      [
        clipStr(item.id, 128),
        clipStr(item.title, 180),
        clipStr(item.description, 500),
        safeUrl(item.videoUrl, 500),
        safeUrl(item.thumbnailUrl, 500),
        clipStr(item.duration, 20),
        clipStr(item.category, 60),
        Number(item.order) || 0,
      ]
    );
  }

  async deleteVideo(id: string): Promise<void> {
    await this.getPool().query('DELETE FROM videos WHERE id = $1', [id]);
  }

  async upsertActivity(item: ActivityItem): Promise<void> {
    await this.getPool().query(
      `INSERT INTO activities (id, name, category, schedule, advisor, description_html, image_url, achievement, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name,
         category = EXCLUDED.category,
         schedule = EXCLUDED.schedule,
         advisor = EXCLUDED.advisor,
         description_html = EXCLUDED.description_html,
         image_url = EXCLUDED.image_url,
         achievement = EXCLUDED.achievement,
         sort_order = EXCLUDED.sort_order`,
      [
        clipStr(item.id, 128),
        clipStr(item.name, 140),
        clipStr(item.category, 60),
        clipStr(item.schedule, 120),
        clipStr(item.advisor, 120),
        clipStr(item.descriptionHtml, 20000),
        safeUrl(item.imageUrl, 500),
        clipStr(item.achievement, 200),
        Number(item.order) || 0,
      ]
    );
  }

  async deleteActivity(id: string): Promise<void> {
    await this.getPool().query('DELETE FROM activities WHERE id = $1', [id]);
  }

  async upsertTeacher(item: Teacher): Promise<void> {
    await this.getPool().query(
      `INSERT INTO teachers (id, name, role, subject, education, photo_url, is_staff, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name,
         role = EXCLUDED.role,
         subject = EXCLUDED.subject,
         education = EXCLUDED.education,
         photo_url = EXCLUDED.photo_url,
         is_staff = EXCLUDED.is_staff,
         sort_order = EXCLUDED.sort_order`,
      [
        clipStr(item.id, 128),
        clipStr(item.name, 140),
        clipStr(item.role, 120),
        clipStr(item.subject, 140),
        clipStr(item.education, 120),
        safeUrl(item.photoUrl, 500),
        Boolean(item.isStaff),
        Number(item.order) || 0,
      ]
    );
  }

  async deleteTeacher(id: string): Promise<void> {
    await this.getPool().query('DELETE FROM teachers WHERE id = $1', [id]);
  }

  async upsertMedia(item: MediaItem): Promise<void> {
    await this.getPool().query(
      `INSERT INTO media (id, name, kind, url, storage_path, mime_type, size_bytes, created_at, created_ts)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name,
         kind = EXCLUDED.kind,
         url = EXCLUDED.url,
         storage_path = EXCLUDED.storage_path,
         mime_type = EXCLUDED.mime_type,
         size_bytes = EXCLUDED.size_bytes`,
      [
        clipStr(item.id, 128),
        clipStr(item.name, 160),
        clipStr(item.kind, 20),
        safeUrl(item.url, 2000),
        clipStr(item.storagePath, 500),
        clipStr(item.mimeType, 120),
        Math.max(0, Number(item.sizeBytes) || 0),
        item.createdAt || new Date().toLocaleDateString('id-ID'),
        Date.now(),
      ]
    );
  }

  async deleteMedia(id: string): Promise<void> {
    await this.getPool().query('DELETE FROM media WHERE id = $1', [id]);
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
    await this.getPool().query(
      `INSERT INTO inquiries (id, owner_uid, student_name, email, phone, target_major, message, status, created_at, created_ts)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        entry.id,
        entry.ownerUid || '',
        entry.studentName,
        entry.email,
        entry.phone,
        entry.targetMajor,
        entry.message,
        entry.status,
        entry.createdAt || '',
        Date.now(),
      ]
    );
    return entry;
  }

  async listInquiries(): Promise<PpdbInquiry[]> {
    const res = await this.getPool().query(
      'SELECT * FROM inquiries ORDER BY created_ts DESC LIMIT 100'
    );
    return res.rows.map((r) => ({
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
    await this.getPool().query('UPDATE inquiries SET status = $1 WHERE id = $2', [
      status,
      id,
    ]);
  }

  async deleteInquiry(id: string): Promise<void> {
    await this.getPool().query('DELETE FROM inquiries WHERE id = $1', [id]);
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
    const res = await this.getPool().query(
      'SELECT value FROM app_secrets WHERE key = $1',
      ['admin_password_hash']
    );
    return res.rows[0]?.value ? String(res.rows[0].value) : null;
  }

  async setAdminPasswordHash(hash: string): Promise<void> {
    await this.getPool().query(
      `INSERT INTO app_secrets (key, value) VALUES ($1, $2)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
      ['admin_password_hash', hash]
    );
  }

  async close(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
    }
  }
}
