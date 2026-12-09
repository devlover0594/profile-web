import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import {
  createAdminToken,
  extractBearerToken,
  hashPassword,
  verifyAdminPassword,
  verifyAdminToken,
} from './server/auth.ts';
import { DatabaseManager, isValidDatabaseDriver } from './server/db/manager.ts';
import type {
  ActivityItem,
  HomeSection,
  Major,
  MediaItem,
  MediaKind,
  NewsArticle,
  PpdbInquiry,
  SchoolDataState,
  SiteConfig,
  Teacher,
  VideoItem,
} from './src/types/school.ts';

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.env.DATA_DIR || './data');
const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || './uploads');
const IS_PROD = process.env.NODE_ENV === 'production';

const ALLOWED_UPLOAD_TYPES: Record<string, { ext: string; kind: MediaKind }> = {
  'image/jpeg': { ext: '.jpg', kind: 'image' },
  'image/jpg': { ext: '.jpg', kind: 'image' },
  'image/png': { ext: '.png', kind: 'image' },
  'image/webp': { ext: '.webp', kind: 'image' },
  'image/gif': { ext: '.gif', kind: 'image' },
  'video/mp4': { ext: '.mp4', kind: 'video' },
  'video/webm': { ext: '.webm', kind: 'video' },
  'application/pdf': { ext: '.pdf', kind: 'document' },
};

function requireAdminToken(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req.headers.authorization);
  if (!verifyAdminToken(token)) {
    res.status(401).json({
      error: 'Sesi admin server tidak valid atau kedaluwarsa. Silakan masuk ulang.',
    });
    return;
  }
  next();
}

async function startServer(): Promise<void> {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });

  const dbManager = new DatabaseManager(DATA_DIR);
  await dbManager.init();

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '4mb' }));

  // Serve locally uploaded files safely with path confinement
  app.get('/uploads/:filename', (req: Request, res: Response) => {
    const rawName = String(req.params.filename || '');
    const safeBase = path.basename(rawName);
    if (!safeBase || safeBase !== rawName || !/^[a-zA-Z0-9._-]+$/.test(safeBase)) {
      res.status(400).json({ error: 'Nama berkas tidak valid.' });
      return;
    }
    const resolved = path.resolve(UPLOAD_DIR, safeBase);
    if (!resolved.startsWith(UPLOAD_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'Berkas tidak ditemukan.' });
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(resolved);
  });

  // Healthcheck for Docker & orchestrators
  app.get('/api/health', async (_req: Request, res: Response) => {
    try {
      const driver = dbManager.getActiveDriver();
      if (driver !== 'firestore') {
        await dbManager.getRepository().ping();
      }
      res.json({ status: 'ok', driver });
    } catch (err) {
      res.status(503).json({
        status: 'error',
        error: err instanceof Error ? err.message : 'Database check failed',
      });
    }
  });

  // Public bootstrap: tells client whether to load from Firestore or Server API
  app.get('/api/bootstrap', async (_req: Request, res: Response) => {
    try {
      const status = await dbManager.getStatusInfo();
      if (status.driver === 'firestore') {
        res.json({ status, data: null, source: 'firestore' });
        return;
      }
      const data = await dbManager.getRepository().getSchoolData();
      res.json({ status, data, source: `server-${status.driver}` });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal memuat konfigurasi server.',
      });
    }
  });

  app.get('/api/school-data', async (_req: Request, res: Response) => {
    try {
      const status = await dbManager.getStatusInfo();
      const data = await dbManager.getRepository().getSchoolData();
      res.json({ driver: status.driver, data });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal membaca data sekolah.',
      });
    }
  });

  // Public PPDB inquiry submission (for non-Firestore server database modes)
  app.post('/api/inquiries', async (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const studentName = String(body.studentName || '').trim();
      const email = String(body.email || '').trim();
      const phone = String(body.phone || '').trim();
      const targetMajor = String(body.targetMajor || '').trim();
      const message = String(body.message || '').trim();
      const ownerUid = String(body.ownerUid || '').trim();

      if (studentName.length < 3 || !email.includes('@') || phone.length < 8 || !targetMajor || message.length < 10) {
        res.status(400).json({ error: 'Data konsultasi PPDB tidak lengkap atau tidak valid.' });
        return;
      }

      const created = await dbManager.getRepository().createInquiry({
        ownerUid,
        studentName,
        email,
        phone,
        targetMajor,
        message,
      });
      res.status(201).json({ id: created.id, inquiry: created });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal menyimpan pesan PPDB.',
      });
    }
  });

  // Server Admin Auth (for self-hosted SQLite/Postgres/MySQL/JSON & DB management)
  app.get('/api/auth/status', async (req: Request, res: Response) => {
    try {
      const status = await dbManager.getStatusInfo();
      const token = extractBearerToken(req.headers.authorization);
      const authenticated = verifyAdminToken(token);
      res.json({ ...status, authenticated });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal memeriksa status auth.',
      });
    }
  });

  app.post('/api/auth/claim', async (req: Request, res: Response) => {
    try {
      const status = await dbManager.getStatusInfo();
      if (status.hasEnvPassword || !status.needsAdminClaim) {
        res.status(409).json({
          error: 'Password admin sudah ditetapkan. Silakan masuk dengan password admin.',
        });
        return;
      }
      const password = String((req.body as { password?: unknown })?.password || '');
      if (password.length < 6 || password.length > 128) {
        res.status(400).json({
          error: 'Password admin minimal 6 karakter dan maksimal 128 karakter.',
        });
        return;
      }
      const hash = hashPassword(password);
      await dbManager.getRepository().setAdminPasswordHash(hash);
      const token = createAdminToken();
      res.status(201).json({ token });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal menetapkan password admin.',
      });
    }
  });

  app.post('/api/auth/login', async (req: Request, res: Response) => {
    try {
      const password = String((req.body as { password?: unknown })?.password || '');
      const claimedHash = await dbManager.getRepository().getAdminPasswordHash();
      const ok = verifyAdminPassword(password, claimedHash);
      if (!ok) {
        res.status(401).json({ error: 'Password admin tidak sesuai.' });
        return;
      }
      const token = createAdminToken();
      res.json({ token });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal memverifikasi login.',
      });
    }
  });

  app.post('/api/auth/verify', (req: Request, res: Response) => {
    const token = extractBearerToken(req.headers.authorization);
    if (!verifyAdminToken(token)) {
      res.status(401).json({ authenticated: false });
      return;
    }
    res.json({ authenticated: true });
  });

  // Protected Admin Database & Content Routes
  app.get('/api/admin/database', requireAdminToken, async (_req: Request, res: Response) => {
    try {
      const status = await dbManager.getStatusInfo();
      res.json(status);
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal memuat status database.',
      });
    }
  });

  app.post('/api/admin/database/test', requireAdminToken, async (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as { driver?: string; connectionUrl?: string };
      const driver = String(body.driver || '').trim().toLowerCase();
      if (!isValidDatabaseDriver(driver)) {
        res.status(400).json({ error: 'Jenis database tidak dikenali.' });
        return;
      }
      const result = await dbManager.testConnection(driver, body.connectionUrl);
      res.json(result);
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Koneksi database gagal.',
      });
    }
  });

  app.post('/api/admin/database/switch', requireAdminToken, async (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as {
        driver?: string;
        connectionUrl?: string;
        migrateCurrentData?: boolean;
        currentData?: SchoolDataState;
      };
      const driver = String(body.driver || '').trim().toLowerCase();
      if (!isValidDatabaseDriver(driver)) {
        res.status(400).json({ error: 'Jenis database tidak dikenali.' });
        return;
      }
      await dbManager.switchDriver({
        driver,
        connectionUrl: body.connectionUrl,
        seedData: body.migrateCurrentData ? body.currentData : undefined,
      });
      const status = await dbManager.getStatusInfo();
      let data: SchoolDataState | null = null;
      if (status.driver !== 'firestore') {
        data = await dbManager.getRepository().getSchoolData();
      }
      res.json({ status, data });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Gagal mengganti database aktif.',
      });
    }
  });

  app.put('/api/admin/config', requireAdminToken, async (req: Request, res: Response) => {
    try {
      await dbManager.getRepository().saveSiteConfig(req.body as SiteConfig);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menyimpan config.' });
    }
  });

  app.put('/api/admin/sections', requireAdminToken, async (req: Request, res: Response) => {
    try {
      const sections = (req.body as { sections?: HomeSection[] })?.sections;
      if (!Array.isArray(sections)) {
        res.status(400).json({ error: 'Payload seksi tidak valid.' });
        return;
      }
      await dbManager.getRepository().saveSections(sections);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menyimpan seksi.' });
    }
  });

  app.delete('/api/admin/sections/:id', requireAdminToken, async (req: Request, res: Response) => {
    try {
      await dbManager.getRepository().deleteSection(String(req.params.id));
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menghapus seksi.' });
    }
  });

  app.put('/api/admin/majors/:id', requireAdminToken, async (req: Request, res: Response) => {
    try {
      const major = { ...(req.body as Major), id: String(req.params.id) };
      await dbManager.getRepository().upsertMajor(major);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menyimpan kejuruan.' });
    }
  });

  app.put('/api/admin/majors-reorder', requireAdminToken, async (req: Request, res: Response) => {
    try {
      const items = (req.body as { items?: Major[] })?.items;
      if (!Array.isArray(items)) {
        res.status(400).json({ error: 'Payload urutan kejuruan tidak valid.' });
        return;
      }
      for (const m of items) await dbManager.getRepository().upsertMajor(m);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal mengurutkan kejuruan.' });
    }
  });

  app.delete('/api/admin/majors/:id', requireAdminToken, async (req: Request, res: Response) => {
    try {
      await dbManager.getRepository().deleteMajor(String(req.params.id));
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menghapus kejuruan.' });
    }
  });

  app.put('/api/admin/news/:id', requireAdminToken, async (req: Request, res: Response) => {
    try {
      const item = { ...(req.body as NewsArticle), id: String(req.params.id) };
      await dbManager.getRepository().upsertNews(item);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menyimpan berita.' });
    }
  });

  app.put('/api/admin/news-reorder', requireAdminToken, async (req: Request, res: Response) => {
    try {
      const items = (req.body as { items?: NewsArticle[] })?.items;
      if (!Array.isArray(items)) {
        res.status(400).json({ error: 'Payload urutan berita tidak valid.' });
        return;
      }
      for (const n of items) await dbManager.getRepository().upsertNews(n);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal mengurutkan berita.' });
    }
  });

  app.delete('/api/admin/news/:id', requireAdminToken, async (req: Request, res: Response) => {
    try {
      await dbManager.getRepository().deleteNews(String(req.params.id));
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menghapus berita.' });
    }
  });

  app.put('/api/admin/videos/:id', requireAdminToken, async (req: Request, res: Response) => {
    try {
      const item = { ...(req.body as VideoItem), id: String(req.params.id) };
      await dbManager.getRepository().upsertVideo(item);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menyimpan video.' });
    }
  });

  app.put('/api/admin/videos-reorder', requireAdminToken, async (req: Request, res: Response) => {
    try {
      const items = (req.body as { items?: VideoItem[] })?.items;
      if (!Array.isArray(items)) {
        res.status(400).json({ error: 'Payload urutan video tidak valid.' });
        return;
      }
      for (const v of items) await dbManager.getRepository().upsertVideo(v);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal mengurutkan video.' });
    }
  });

  app.delete('/api/admin/videos/:id', requireAdminToken, async (req: Request, res: Response) => {
    try {
      await dbManager.getRepository().deleteVideo(String(req.params.id));
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menghapus video.' });
    }
  });

  app.put('/api/admin/activities/:id', requireAdminToken, async (req: Request, res: Response) => {
    try {
      const item = { ...(req.body as ActivityItem), id: String(req.params.id) };
      await dbManager.getRepository().upsertActivity(item);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menyimpan kegiatan.' });
    }
  });

  app.put('/api/admin/activities-reorder', requireAdminToken, async (req: Request, res: Response) => {
    try {
      const items = (req.body as { items?: ActivityItem[] })?.items;
      if (!Array.isArray(items)) {
        res.status(400).json({ error: 'Payload urutan kegiatan tidak valid.' });
        return;
      }
      for (const a of items) await dbManager.getRepository().upsertActivity(a);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal mengurutkan kegiatan.' });
    }
  });

  app.delete('/api/admin/activities/:id', requireAdminToken, async (req: Request, res: Response) => {
    try {
      await dbManager.getRepository().deleteActivity(String(req.params.id));
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menghapus kegiatan.' });
    }
  });

  app.put('/api/admin/teachers/:id', requireAdminToken, async (req: Request, res: Response) => {
    try {
      const item = { ...(req.body as Teacher), id: String(req.params.id) };
      await dbManager.getRepository().upsertTeacher(item);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menyimpan guru/staf.' });
    }
  });

  app.put('/api/admin/teachers-reorder', requireAdminToken, async (req: Request, res: Response) => {
    try {
      const items = (req.body as { items?: Teacher[] })?.items;
      if (!Array.isArray(items)) {
        res.status(400).json({ error: 'Payload urutan guru/staf tidak valid.' });
        return;
      }
      for (const t of items) await dbManager.getRepository().upsertTeacher(t);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal mengurutkan guru/staf.' });
    }
  });

  app.delete('/api/admin/teachers/:id', requireAdminToken, async (req: Request, res: Response) => {
    try {
      await dbManager.getRepository().deleteTeacher(String(req.params.id));
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menghapus guru/staf.' });
    }
  });

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 25 * 1024 * 1024 },
  });

  app.post(
    '/api/admin/media/upload',
    requireAdminToken,
    upload.single('file'),
    async (req: Request, res: Response) => {
      try {
        const file = req.file;
        if (!file) {
          res.status(400).json({ error: 'Berkas unggahan tidak ditemukan.' });
          return;
        }
        const meta = ALLOWED_UPLOAD_TYPES[file.mimetype.toLowerCase()];
        if (!meta) {
          res.status(400).json({
            error: 'Format berkas tidak didukung. Gunakan JPG, PNG, WebP, GIF, MP4, WebM, atau PDF.',
          });
          return;
        }

        const safeName = `${Date.now()}_${crypto.randomUUID().slice(0, 8)}${meta.ext}`;
        const dest = path.resolve(UPLOAD_DIR, safeName);
        if (!dest.startsWith(UPLOAD_DIR + path.sep)) {
          res.status(400).json({ error: 'Lokasi penyimpanan tidak valid.' });
          return;
        }
        fs.writeFileSync(dest, file.buffer);

        const mediaItem: MediaItem = {
          id: `med_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
          name: String(file.originalname || safeName).slice(0, 160),
          kind: meta.kind,
          url: `/uploads/${safeName}`,
          storagePath: `local-uploads:${safeName}`,
          mimeType: file.mimetype,
          sizeBytes: file.size,
          createdAt: new Date().toLocaleDateString('id-ID'),
        };

        await dbManager.getRepository().upsertMedia(mediaItem);
        res.status(201).json({ item: mediaItem });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Gagal mengunggah berkas ke server.',
        });
      }
    }
  );

  app.put('/api/admin/media/:id', requireAdminToken, async (req: Request, res: Response) => {
    try {
      const item = { ...(req.body as MediaItem), id: String(req.params.id) };
      await dbManager.getRepository().upsertMedia(item);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menyimpan media.' });
    }
  });

  app.delete('/api/admin/media/:id', requireAdminToken, async (req: Request, res: Response) => {
    try {
      const id = String(req.params.id);
      const existingList = (await dbManager.getRepository().getSchoolData()).media;
      const target = existingList.find((m) => m.id === id);
      if (target?.storagePath?.startsWith('local-uploads:')) {
        const fileName = path.basename(
          target.storagePath.slice('local-uploads:'.length)
        );
        const resolved = path.resolve(UPLOAD_DIR, fileName);
        if (resolved.startsWith(UPLOAD_DIR + path.sep) && fs.existsSync(resolved)) {
          fs.unlinkSync(resolved);
        }
      }
      await dbManager.getRepository().deleteMedia(id);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menghapus media.' });
    }
  });

  app.get('/api/admin/inquiries', requireAdminToken, async (_req: Request, res: Response) => {
    try {
      const items = await dbManager.getRepository().listInquiries();
      res.json({ items });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memuat kotak masuk PPDB.' });
    }
  });

  app.patch('/api/admin/inquiries/:id', requireAdminToken, async (req: Request, res: Response) => {
    try {
      const status = String((req.body as { status?: unknown })?.status || '') as PpdbInquiry['status'];
      if (!['baru', 'diproses', 'selesai'].includes(status)) {
        res.status(400).json({ error: 'Status PPDB tidak valid.' });
        return;
      }
      await dbManager.getRepository().updateInquiryStatus(String(req.params.id), status);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memperbarui status PPDB.' });
    }
  });

  app.delete('/api/admin/inquiries/:id', requireAdminToken, async (req: Request, res: Response) => {
    try {
      await dbManager.getRepository().deleteInquiry(String(req.params.id));
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menghapus pesan PPDB.' });
    }
  });

  app.post('/api/admin/seed', requireAdminToken, async (req: Request, res: Response) => {
    try {
      await dbManager.getRepository().seedAll(req.body as SchoolDataState);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menyinkronkan data.' });
    }
  });

  // Frontend mounting: Vite middleware in dev, static dist/ in production
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
        res.status(404).json({ error: 'Endpoint tidak ditemukan.' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `[SMK Portal] Server aktif di http://0.0.0.0:${PORT} (mode=${
        IS_PROD ? 'production' : 'development'
      }, db=${dbManager.getActiveDriver()})`
    );
  });

  const shutdown = async () => {
    server.close();
    await dbManager.close();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
