import fs from 'node:fs';
import path from 'node:path';
import type {
  DatabaseDriver,
  DatabaseOptionMeta,
  DatabaseStatusInfo,
  SchoolDataState,
  ServerDbDriver,
} from '../../src/types/school.ts';
import { JsonDatabaseAdapter } from './jsonAdapter.ts';
import { MysqlDatabaseAdapter } from './mysqlAdapter.ts';
import { PostgresDatabaseAdapter } from './postgresAdapter.ts';
import { SqliteDatabaseAdapter } from './sqliteAdapter.ts';
import type { DatabaseRepository } from './types.ts';

const VALID_DRIVERS: DatabaseDriver[] = [
  'firestore',
  'sqlite',
  'postgres',
  'mysql',
  'json',
];

export function isValidDatabaseDriver(val: string): val is DatabaseDriver {
  return VALID_DRIVERS.includes(val as DatabaseDriver);
}

export function maskConnectionUrl(raw: string): string {
  if (!raw) return '';
  try {
    const parsed = new URL(raw);
    if (parsed.password) {
      parsed.password = '****';
    }
    return parsed.toString();
  } catch {
    return raw.replace(/:[^:@/]+@/, ':****@');
  }
}

export class DatabaseManager {
  private readonly dataDir: string;
  private readonly runtimeConfigPath: string;
  private activeDriver: DatabaseDriver = 'firestore';
  private serverDriver: ServerDbDriver = 'sqlite';
  private repo: DatabaseRepository | null = null;
  private customPgUrl = '';
  private customMysqlUrl = '';

  constructor(dataDir: string) {
    this.dataDir = path.resolve(dataDir);
    this.runtimeConfigPath = path.join(this.dataDir, 'db-runtime.json');
  }

  private resolveInitialDriver(): DatabaseDriver {
    // 1. Check persisted runtime selection (non-secret driver choice only)
    if (fs.existsSync(this.runtimeConfigPath)) {
      try {
        const parsed = JSON.parse(
          fs.readFileSync(this.runtimeConfigPath, 'utf8')
        ) as { driver?: string };
        if (parsed.driver && isValidDatabaseDriver(parsed.driver)) {
          return parsed.driver;
        }
      } catch {
        // Ignore corrupt runtime config
      }
    }

    // 2. Explicit env var override
    const envDriver = (process.env.DB_DRIVER || '').trim().toLowerCase();
    if (envDriver && isValidDatabaseDriver(envDriver)) {
      return envDriver;
    }

    // 3. Auto-detect connection strings
    if ((process.env.DATABASE_URL || '').trim()) return 'postgres';
    if ((process.env.MYSQL_URL || '').trim()) return 'mysql';

    // 4. Self-hosted / Docker defaults to built-in SQLite; AI Studio defaults to Firestore
    if (process.env.SELF_HOSTED === 'true') {
      return 'sqlite';
    }
    return 'firestore';
  }

  private resolveConnectionTarget(driver: ServerDbDriver): string {
    switch (driver) {
      case 'sqlite':
        return process.env.SQLITE_PATH || path.join(this.dataDir, 'school.db');
      case 'json':
        return process.env.JSON_DB_PATH || path.join(this.dataDir, 'school-db.json');
      case 'postgres':
        return (this.customPgUrl || process.env.DATABASE_URL || '').trim();
      case 'mysql':
        return (this.customMysqlUrl || process.env.MYSQL_URL || '').trim();
    }
  }

  private createAdapter(
    driver: ServerDbDriver,
    overrideUrl?: string
  ): DatabaseRepository {
    switch (driver) {
      case 'sqlite':
        return new SqliteDatabaseAdapter(
          overrideUrl || this.resolveConnectionTarget('sqlite')
        );
      case 'json':
        return new JsonDatabaseAdapter(
          overrideUrl || this.resolveConnectionTarget('json')
        );
      case 'postgres': {
        const url = (overrideUrl || this.resolveConnectionTarget('postgres')).trim();
        if (!url) {
          throw new Error(
            'DATABASE_URL belum diatur. Isi string koneksi PostgreSQL di environment atau form pengaturan.'
          );
        }
        return new PostgresDatabaseAdapter(url);
      }
      case 'mysql': {
        const url = (overrideUrl || this.resolveConnectionTarget('mysql')).trim();
        if (!url) {
          throw new Error(
            'MYSQL_URL belum diatur. Isi string koneksi MySQL/MariaDB di environment atau form pengaturan.'
          );
        }
        return new MysqlDatabaseAdapter(url);
      }
    }
  }

  async init(): Promise<void> {
    fs.mkdirSync(this.dataDir, { recursive: true });
    const chosen = this.resolveInitialDriver();
    this.activeDriver = chosen;

    if (chosen === 'firestore') {
      // Keep an underlying local SQLite/JSON repo ready for admin password claim if Firestore is active
      this.serverDriver = 'sqlite';
      this.repo = this.createAdapter('sqlite');
      await this.repo.init();
      return;
    }

    this.serverDriver = chosen;
    try {
      this.repo = this.createAdapter(chosen);
      await this.repo.init();
    } catch (err) {
      console.error(
        `Gagal inisialisasi driver ${chosen}, fallback ke SQLite lokal:`,
        err
      );
      this.activeDriver = 'sqlite';
      this.serverDriver = 'sqlite';
      this.repo = this.createAdapter('sqlite');
      await this.repo.init();
    }
  }

  getActiveDriver(): DatabaseDriver {
    return this.activeDriver;
  }

  getRepository(): DatabaseRepository {
    if (!this.repo) {
      throw new Error('Database repository not initialized.');
    }
    return this.repo;
  }

  async testConnection(
    driver: DatabaseDriver,
    connectionUrl?: string
  ): Promise<{ ok: boolean; message: string }> {
    if (driver === 'firestore') {
      return {
        ok: true,
        message: 'Konfigurasi Firebase Firestore siap digunakan oleh klien.',
      };
    }

    const tempRepo = this.createAdapter(driver, connectionUrl?.trim() || undefined);
    try {
      await tempRepo.init();
      await tempRepo.ping();
      return {
        ok: true,
        message: `Koneksi ke ${driver.toUpperCase()} berhasil dan skema siap.`,
      };
    } finally {
      await tempRepo.close();
    }
  }

  async switchDriver(params: {
    driver: DatabaseDriver;
    connectionUrl?: string;
    seedData?: SchoolDataState;
  }): Promise<void> {
    const { driver, connectionUrl, seedData } = params;
    const trimmedUrl = (connectionUrl || '').trim();

    if (driver === 'firestore') {
      this.activeDriver = 'firestore';
      this.persistRuntimeDriver('firestore');
      return;
    }

    if (driver === 'postgres' && trimmedUrl) {
      this.customPgUrl = trimmedUrl;
    } else if (driver === 'mysql' && trimmedUrl) {
      this.customMysqlUrl = trimmedUrl;
    }

    const nextRepo = this.createAdapter(driver, trimmedUrl || undefined);
    await nextRepo.init();
    await nextRepo.ping();

    // Preserve any existing claimed admin password hash across server driver switches
    const previousHash = this.repo ? await this.repo.getAdminPasswordHash() : null;
    const nextHash = await nextRepo.getAdminPasswordHash();
    if (previousHash && !nextHash) {
      await nextRepo.setAdminPasswordHash(previousHash);
    }

    if (seedData) {
      await nextRepo.seedAll(seedData);
    }

    if (this.repo && this.repo !== nextRepo) {
      await this.repo.close();
    }
    this.repo = nextRepo;
    this.activeDriver = driver;
    this.serverDriver = driver;
    this.persistRuntimeDriver(driver);
  }

  private persistRuntimeDriver(driver: DatabaseDriver): void {
    fs.mkdirSync(this.dataDir, { recursive: true });
    // Stores ONLY non-secret active driver choice; credentials remain in process.env or memory
    fs.writeFileSync(
      this.runtimeConfigPath,
      JSON.stringify({ driver, updatedAt: new Date().toISOString() }, null, 2),
      'utf8'
    );
  }

  async getStatusInfo(): Promise<DatabaseStatusInfo> {
    const hasEnvPassword = Boolean((process.env.ADMIN_PASSWORD || '').trim());
    const claimedHash = this.repo ? await this.repo.getAdminPasswordHash() : null;
    const adminConfigured = hasEnvPassword || Boolean(claimedHash);

    const pgConfigured = Boolean(this.resolveConnectionTarget('postgres'));
    const mysqlConfigured = Boolean(this.resolveConnectionTarget('mysql'));

    const availableDrivers: DatabaseOptionMeta[] = [
      {
        id: 'firestore',
        name: 'Firebase Firestore (Cloud)',
        description:
          'Database NoSQL serverless milik Google Firebase lengkap dengan Google Login.',
        requiresExternalServer: false,
        configured: true,
      },
      {
        id: 'sqlite',
        name: 'SQLite Terpadu (Self-Hosted)',
        description:
          'Database SQL cepat tanpa server tambahan, langsung berjalan di dalam kontainer Docker.',
        requiresExternalServer: false,
        configured: true,
      },
      {
        id: 'postgres',
        name: 'PostgreSQL',
        description:
          'Database relasional tangguh skala produksi via DATABASE_URL atau container Docker Compose.',
        requiresExternalServer: true,
        configured: pgConfigured,
      },
      {
        id: 'mysql',
        name: 'MySQL / MariaDB',
        description:
          'Database SQL populer via MYSQL_URL atau container Docker Compose.',
        requiresExternalServer: true,
        configured: mysqlConfigured,
      },
      {
        id: 'json',
        name: 'JSON File Store (Portabel)',
        description:
          'Penyimpanan berkas JSON datar ultra-ringan yang mudah dicadangkan dan dipindahkan.',
        requiresExternalServer: false,
        configured: true,
      },
    ];

    const target =
      this.activeDriver === 'firestore'
        ? 'Firebase Cloud Firestore'
        : maskConnectionUrl(this.resolveConnectionTarget(this.serverDriver));

    return {
      driver: this.activeDriver,
      serverDriver: this.serverDriver,
      storageMode:
        this.activeDriver === 'firestore' ? 'firebase-storage' : 'local-uploads',
      connectionTarget: target,
      authMode:
        this.activeDriver === 'firestore' ? 'firebase-auth' : 'server-password',
      adminConfigured,
      needsAdminClaim: !adminConfigured,
      hasEnvPassword,
      supportsLocalUploads: true,
      availableDrivers,
    };
  }

  async close(): Promise<void> {
    if (this.repo) {
      await this.repo.close();
      this.repo = null;
    }
  }
}
