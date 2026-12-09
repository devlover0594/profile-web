import mysql from 'mysql2/promise';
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

export class MysqlDatabaseAdapter implements DatabaseRepository {
  private readonly connectionUri: string;
  private pool: mysql.Pool | null = null;

  constructor(connectionUri: string) {
    this.connectionUri = connectionUri;
  }

  private getPool(): mysql.Pool {
    if (!this.pool) {
      throw new Error('MySQL pool is not initialized.');
    }
    return this.pool;
  }

  async init(): Promise<void> {
    this.pool = mysql.createPool({
      uri: this.connectionUri,
      connectTimeout: 8000,
      waitForConnections: true,
      connectionLimit: 10,
    });

    const ddlStatements = [
      `CREATE TABLE IF NOT EXISTS site_config (
        id VARCHAR(64) PRIMARY KEY,
        payload LONGTEXT NOT NULL,
        updated_at BIGINT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS sections (
        id VARCHAR(128) PRIMARY KEY,
        kind VARCHAR(40) NOT NULL,
        title VARCHAR(140) NOT NULL,
        subtitle VARCHAR(300) NOT NULL,
        visible TINYINT(1) NOT NULL,
        sort_order INT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS majors (
        id VARCHAR(128) PRIMARY KEY,
        code VARCHAR(20) NOT NULL,
        name VARCHAR(140) NOT NULL,
        short_summary VARCHAR(400) NOT NULL,
        description_html LONGTEXT NOT NULL,
        image_url VARCHAR(500) NOT NULL,
        head_of_program VARCHAR(120) NOT NULL,
        career_prospects VARCHAR(400) NOT NULL,
        quota INT NOT NULL,
        sort_order INT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS news (
        id VARCHAR(128) PRIMARY KEY,
        title VARCHAR(200) NOT NULL,
        summary VARCHAR(500) NOT NULL,
        content_html LONGTEXT NOT NULL,
        category VARCHAR(60) NOT NULL,
        author VARCHAR(120) NOT NULL,
        published_date VARCHAR(40) NOT NULL,
        read_time VARCHAR(30) NOT NULL,
        image_url VARCHAR(500) NOT NULL,
        is_headline TINYINT(1) NOT NULL,
        sort_order INT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS videos (
        id VARCHAR(128) PRIMARY KEY,
        title VARCHAR(180) NOT NULL,
        description VARCHAR(500) NOT NULL,
        video_url VARCHAR(500) NOT NULL,
        thumbnail_url VARCHAR(500) NOT NULL,
        duration VARCHAR(20) NOT NULL,
        category VARCHAR(60) NOT NULL,
        sort_order INT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS activities (
        id VARCHAR(128) PRIMARY KEY,
        name VARCHAR(140) NOT NULL,
        category VARCHAR(60) NOT NULL,
        schedule VARCHAR(120) NOT NULL,
        advisor VARCHAR(120) NOT NULL,
        description_html LONGTEXT NOT NULL,
        image_url VARCHAR(500) NOT NULL,
        achievement VARCHAR(200) NOT NULL,
        sort_order INT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS teachers (
        id VARCHAR(128) PRIMARY KEY,
        name VARCHAR(140) NOT NULL,
        role VARCHAR(120) NOT NULL,
        subject VARCHAR(140) NOT NULL,
        education VARCHAR(120) NOT NULL,
        photo_url VARCHAR(500) NOT NULL,
        is_staff TINYINT(1) NOT NULL,
        sort_order INT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS media (
        id VARCHAR(128) PRIMARY KEY,
        name VARCHAR(160) NOT NULL,
        kind VARCHAR(20) NOT NULL,
        url TEXT NOT NULL,
        storage_path VARCHAR(500) NOT NULL,
        mime_type VARCHAR(120) NOT NULL,
        size_bytes BIGINT NOT NULL,
        created_at VARCHAR(60) NOT NULL,
        created_ts BIGINT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS inquiries (
        id VARCHAR(128) PRIMARY KEY,
        owner_uid VARCHAR(128) NOT NULL,
        student_name VARCHAR(120) NOT NULL,
        email VARCHAR(120) NOT NULL,
        phone VARCHAR(30) NOT NULL,
        target_major VARCHAR(120) NOT NULL,
        message TEXT NOT NULL,
        status VARCHAR(20) NOT NULL,
        created_at VARCHAR(60) NOT NULL,
        created_ts BIGINT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS app_secrets (
        secret_key VARCHAR(128) PRIMARY KEY,
        secret_value TEXT NOT NULL
      )`,
    ];

    for (const stmt of ddlStatements) {
      await this.pool.query(stmt);
    }

    const [rows] = await this.pool.query<mysql.RowDataPacket[]>(
      'SELECT id FROM site_config WHERE id = ?',
      ['main']
    );
    if (rows.length === 0) {
      await this.seedAll(DEFAULT_SCHOOL_DATA);
    }
  }

  async ping(): Promise<void> {
    await this.getPool().query('SELECT 1');
  }

  async getSchoolData(): Promise<SchoolDataState> {
    const pool = this.getPool();
    const [cfgRows] = await pool.query<mysql.RowDataPacket[]>(
      'SELECT payload FROM site_config WHERE id = ?',
      ['main']
    );
    const configPayload = cfgRows[0]?.payload
      ? (JSON.parse(String(cfgRows[0].payload)) as Partial<SiteConfig>)
      : undefined;
    const config = configPayload
      ? normalizeSiteConfig(configPayload, DEFAULT_SCHOOL_DATA.config)
      : DEFAULT_SCHOOL_DATA.config;

    const [secRows] = await pool.query<mysql.RowDataPacket[]>(
      'SELECT * FROM sections ORDER BY sort_order ASC'
    );
    const [majRows] = await pool.query<mysql.RowDataPacket[]>(
      'SELECT * FROM majors ORDER BY sort_order ASC'
    );
    const [newsRows] = await pool.query<mysql.RowDataPacket[]>(
      'SELECT * FROM news ORDER BY sort_order ASC'
    );
    const [vidRows] = await pool.query<mysql.RowDataPacket[]>(
      'SELECT * FROM videos ORDER BY sort_order ASC'
    );
    const [actRows] = await pool.query<mysql.RowDataPacket[]>(
      'SELECT * FROM activities ORDER BY sort_order ASC'
    );
    const [teachRows] = await pool.query<mysql.RowDataPacket[]>(
      'SELECT * FROM teachers ORDER BY sort_order ASC'
    );
    const [medRows] = await pool.query<mysql.RowDataPacket[]>(
      'SELECT * FROM media ORDER BY created_ts DESC'
    );

    return {
      config,
      sections: secRows.map((r) => ({
        id: String(r.id),
        kind: String(r.kind) as HomeSection['kind'],
        title: String(r.title),
        subtitle: String(r.subtitle),
        visible: Boolean(r.visible),
        order: Number(r.sort_order),
      })),
      majors: majRows.map((r) => ({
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
      news: newsRows.map((r) => ({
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
      videos: vidRows.map((r) => ({
        id: String(r.id),
        title: String(r.title),
        description: String(r.description),
        videoUrl: String(r.video_url),
        thumbnailUrl: String(r.thumbnail_url),
        duration: String(r.duration),
        category: String(r.category),
        order: Number(r.sort_order),
      })),
      activities: actRows.map((r) => ({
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
      teachers: teachRows.map((r) => ({
        id: String(r.id),
        name: String(r.name),
        role: String(r.role),
        subject: String(r.subject),
        education: String(r.education),
        photoUrl: String(r.photo_url),
        isStaff: Boolean(r.is_staff),
        order: Number(r.sort_order),
      })),
      media: medRows.map((r) => ({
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
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE payload = VALUES(payload), updated_at = VALUES(updated_at)`,
      ['main', JSON.stringify(clean), Date.now()]
    );
  }

  async saveSections(sections: HomeSection[]): Promise<void> {
    const conn = await this.getPool().getConnection();
    try {
      await conn.beginTransaction();
      for (const sec of sections) {
        await conn.query(
          `INSERT INTO sections (id, kind, title, subtitle, visible, sort_order)
           VALUES (?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             kind = VALUES(kind),
             title = VALUES(title),
             subtitle = VALUES(subtitle),
             visible = VALUES(visible),
             sort_order = VALUES(sort_order)`,
          [
            clipStr(sec.id, 128),
            clipStr(sec.kind, 40),
            clipStr(sec.title, 140),
            clipStr(sec.subtitle, 300),
            sec.visible ? 1 : 0,
            Number(sec.order) || 0,
          ]
        );
      }
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  async deleteSection(id: string): Promise<void> {
    await this.getPool().query('DELETE FROM sections WHERE id = ?', [id]);
  }

  async upsertMajor(major: Major): Promise<void> {
    await this.getPool().query(
      `INSERT INTO majors (id, code, name, short_summary, description_html, image_url, head_of_program, career_prospects, quota, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         code = VALUES(code),
         name = VALUES(name),
         short_summary = VALUES(short_summary),
         description_html = VALUES(description_html),
         image_url = VALUES(image_url),
         head_of_program = VALUES(head_of_program),
         career_prospects = VALUES(career_prospects),
         quota = VALUES(quota),
         sort_order = VALUES(sort_order)`,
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
    await this.getPool().query('DELETE FROM majors WHERE id = ?', [id]);
  }

  async upsertNews(item: NewsArticle): Promise<void> {
    await this.getPool().query(
      `INSERT INTO news (id, title, summary, content_html, category, author, published_date, read_time, image_url, is_headline, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         title = VALUES(title),
         summary = VALUES(summary),
         content_html = VALUES(content_html),
         category = VALUES(category),
         author = VALUES(author),
         published_date = VALUES(published_date),
         read_time = VALUES(read_time),
         image_url = VALUES(image_url),
         is_headline = VALUES(is_headline),
         sort_order = VALUES(sort_order)`,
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
        item.isHeadline ? 1 : 0,
        Number(item.order) || 0,
      ]
    );
  }

  async deleteNews(id: string): Promise<void> {
    await this.getPool().query('DELETE FROM news WHERE id = ?', [id]);
  }

  async upsertVideo(item: VideoItem): Promise<void> {
    await this.getPool().query(
      `INSERT INTO videos (id, title, description, video_url, thumbnail_url, duration, category, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         title = VALUES(title),
         description = VALUES(description),
         video_url = VALUES(video_url),
         thumbnail_url = VALUES(thumbnail_url),
         duration = VALUES(duration),
         category = VALUES(category),
         sort_order = VALUES(sort_order)`,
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
    await this.getPool().query('DELETE FROM videos WHERE id = ?', [id]);
  }

  async upsertActivity(item: ActivityItem): Promise<void> {
    await this.getPool().query(
      `INSERT INTO activities (id, name, category, schedule, advisor, description_html, image_url, achievement, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         name = VALUES(name),
         category = VALUES(category),
         schedule = VALUES(schedule),
         advisor = VALUES(advisor),
         description_html = VALUES(description_html),
         image_url = VALUES(image_url),
         achievement = VALUES(achievement),
         sort_order = VALUES(sort_order)`,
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
    await this.getPool().query('DELETE FROM activities WHERE id = ?', [id]);
  }

  async upsertTeacher(item: Teacher): Promise<void> {
    await this.getPool().query(
      `INSERT INTO teachers (id, name, role, subject, education, photo_url, is_staff, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         name = VALUES(name),
         role = VALUES(role),
         subject = VALUES(subject),
         education = VALUES(education),
         photo_url = VALUES(photo_url),
         is_staff = VALUES(is_staff),
         sort_order = VALUES(sort_order)`,
      [
        clipStr(item.id, 128),
        clipStr(item.name, 140),
        clipStr(item.role, 120),
        clipStr(item.subject, 140),
        clipStr(item.education, 120),
        safeUrl(item.photoUrl, 500),
        item.isStaff ? 1 : 0,
        Number(item.order) || 0,
      ]
    );
  }

  async deleteTeacher(id: string): Promise<void> {
    await this.getPool().query('DELETE FROM teachers WHERE id = ?', [id]);
  }

  async upsertMedia(item: MediaItem): Promise<void> {
    await this.getPool().query(
      `INSERT INTO media (id, name, kind, url, storage_path, mime_type, size_bytes, created_at, created_ts)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         name = VALUES(name),
         kind = VALUES(kind),
         url = VALUES(url),
         storage_path = VALUES(storage_path),
         mime_type = VALUES(mime_type),
         size_bytes = VALUES(size_bytes)`,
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
    await this.getPool().query('DELETE FROM media WHERE id = ?', [id]);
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
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
    const [rows] = await this.getPool().query<mysql.RowDataPacket[]>(
      'SELECT * FROM inquiries ORDER BY created_ts DESC LIMIT 100'
    );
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
    await this.getPool().query('UPDATE inquiries SET status = ? WHERE id = ?', [
      status,
      id,
    ]);
  }

  async deleteInquiry(id: string): Promise<void> {
    await this.getPool().query('DELETE FROM inquiries WHERE id = ?', [id]);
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
    const [rows] = await this.getPool().query<mysql.RowDataPacket[]>(
      'SELECT secret_value FROM app_secrets WHERE secret_key = ?',
      ['admin_password_hash']
    );
    return rows[0]?.secret_value ? String(rows[0].secret_value) : null;
  }

  async setAdminPasswordHash(hash: string): Promise<void> {
    await this.getPool().query(
      `INSERT INTO app_secrets (secret_key, secret_value) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE secret_value = VALUES(secret_value)`,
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
