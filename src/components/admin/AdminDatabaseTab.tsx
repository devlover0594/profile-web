import React, { useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Database,
  FileJson,
  HardDrive,
  KeyRound,
  Lock,
  PlugZap,
  Server,
  ShieldCheck,
} from 'lucide-react';
import {
  claimServerAdminPassword,
  loginServerAdminPassword,
  switchServerDatabase,
  testServerDatabaseConnection,
} from '../../lib/serverApi';
import type {
  DatabaseDriver,
  DatabaseStatusInfo,
  SchoolDataState,
} from '../../types/school';

interface AdminDatabaseTabProps {
  status: DatabaseStatusInfo | null;
  serverAuthenticated: boolean;
  currentData: SchoolDataState;
  onServerAuthenticated: () => void;
  onDatabaseSwitched: (
    nextStatus: DatabaseStatusInfo,
    nextData: SchoolDataState | null
  ) => void;
}

function getDriverIcon(id: DatabaseDriver) {
  switch (id) {
    case 'firestore':
      return <Cloud className="w-5 h-5" aria-hidden="true" />;
    case 'sqlite':
      return <HardDrive className="w-5 h-5" aria-hidden="true" />;
    case 'postgres':
      return <Database className="w-5 h-5" aria-hidden="true" />;
    case 'mysql':
      return <Server className="w-5 h-5" aria-hidden="true" />;
    case 'json':
      return <FileJson className="w-5 h-5" aria-hidden="true" />;
  }
}

export function AdminDatabaseTab({
  status,
  serverAuthenticated,
  currentData,
  onServerAuthenticated,
  onDatabaseSwitched,
}: AdminDatabaseTabProps) {
  const [selectedDriver, setSelectedDriver] = useState<DatabaseDriver>(
    status?.driver || 'sqlite'
  );
  const [connectionUrl, setConnectionUrl] = useState('');
  const [migrateCurrentData, setMigrateCurrentData] = useState(true);
  const [testing, setTesting] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; msg: string } | null>(
    null
  );
  const [errorMsg, setErrorMsg] = useState('');

  // Server auth state (needed if user entered /su via Google Firebase Auth in Firestore mode)
  const [passwordInput, setPasswordInput] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authErr, setAuthErr] = useState('');

  if (!status) {
    return (
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-600 dark:text-slate-400">
        Backend server API tidak terdeteksi di lingkungan hosting statis ini. Jalankan
        aplikasi melalui Docker atau Node.js (`npm start`) untuk menggunakan opsi
        database SQLite, PostgreSQL, MySQL/MariaDB, atau JSON.
      </div>
    );
  }

  const needsUrl =
    selectedDriver === 'postgres' || selectedDriver === 'mysql';
  const driverMeta = status.availableDrivers.find((d) => d.id === selectedDriver);

  const handleServerAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErr('');
    setAuthBusy(true);
    try {
      if (status.needsAdminClaim) {
        await claimServerAdminPassword(passwordInput);
      } else {
        await loginServerAdminPassword(passwordInput);
      }
      setPasswordInput('');
      onServerAuthenticated();
    } catch (err) {
      setAuthErr(
        err instanceof Error ? err.message : 'Gagal memverifikasi password server.'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    setErrorMsg('');
    try {
      const res = await testServerDatabaseConnection(
        selectedDriver,
        needsUrl ? connectionUrl : undefined
      );
      setTestResult({ ok: res.ok, msg: res.message });
    } catch (err) {
      setTestResult({
        ok: false,
        msg: err instanceof Error ? err.message : 'Koneksi gagal diuji.',
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSwitch = async () => {
    setSwitching(true);
    setErrorMsg('');
    setTestResult(null);
    try {
      const res = await switchServerDatabase({
        driver: selectedDriver,
        connectionUrl: needsUrl ? connectionUrl : undefined,
        migrateCurrentData,
        currentData: migrateCurrentData ? currentData : undefined,
      });
      setConnectionUrl('');
      onDatabaseSwitched(res.status, res.data);
      setTestResult({
        ok: true,
        msg: `Database aktif berhasil diubah ke ${selectedDriver.toUpperCase()}.`,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal beralih ke database pilihan.'
      );
    } finally {
      setSwitching(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Pengaturan Database & Deployment Docker
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Pilih mesin database yang digunakan aplikasi. Selain Firebase Firestore,
          pengguna Docker / self-hosted dapat memilih SQLite terpadu, PostgreSQL,
          MySQL/MariaDB, atau penyimpanan JSON lokal.
        </p>
      </div>

      {/* Current Runtime Summary */}
      <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Database Aktif</p>
          <p className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5 uppercase">
            {status.driver}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
            {status.connectionTarget}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Penyimpanan Media</p>
          <p className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            {status.storageMode === 'firebase-storage'
              ? 'Firebase Storage (Cloud)'
              : 'Disk Lokal Server (/uploads)'}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Mode Autentikasi /su</p>
          <p className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            {status.authMode === 'firebase-auth'
              ? 'Google Firebase Auth'
              : 'Password Admin Server'}
          </p>
        </div>
      </div>

      {!serverAuthenticated ? (
        <form
          onSubmit={handleServerAuthSubmit}
          className="p-6 bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-800 rounded-xl space-y-4"
        >
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 shrink-0">
              {status.needsAdminClaim ? (
                <KeyRound className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Lock className="w-5 h-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {status.needsAdminClaim
                  ? 'Tetapkan Password Admin Server (Pertama Kali)'
                  : 'Verifikasi Password Admin Server'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {status.needsAdminClaim
                  ? 'Untuk menguji atau mengganti mesin database server (SQLite, PostgreSQL, MySQL, JSON), tetapkan password admin server terlebih dahulu.'
                  : 'Masukkan password admin server (atau nilai ADMIN_PASSWORD pada environment Docker) untuk membuka pengaturan database.'}
              </p>
            </div>
          </div>

          {authErr && (
            <div className="p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-lg text-xs text-red-700 dark:text-red-300">
              {authErr}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="password"
              required
              minLength={6}
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder={
                status.needsAdminClaim
                  ? 'Buat password admin (min. 6 karakter)'
                  : 'Masukkan password admin server'
              }
              className="flex-1 px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
            <button
              type="submit"
              disabled={authBusy}
              className="px-4 py-2 text-xs sm:text-sm font-semibold bg-slate-900 dark:bg-blue-600 text-white rounded-lg hover:bg-slate-800 dark:hover:bg-blue-700 cursor-pointer shrink-0"
            >
              {authBusy
                ? 'Memproses...'
                : status.needsAdminClaim
                  ? 'Simpan & Buka Pengaturan DB'
                  : 'Masuk ke Pengaturan DB'}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          {/* Driver Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {status.availableDrivers.map((opt) => {
              const selected = selectedDriver === opt.id;
              const isCurrent = status.driver === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setSelectedDriver(opt.id);
                    setTestResult(null);
                    setErrorMsg('');
                  }}
                  className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                    selected
                      ? 'border-blue-700 dark:border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 ring-2 ring-blue-700/20 dark:ring-blue-500/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                        {getDriverIcon(opt.id)}
                      </div>
                      <div className="flex items-center gap-1.5">
                        {isCurrent && (
                          <span className="px-2 py-0.5 text-[11px] font-semibold rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                            Aktif
                          </span>
                        )}
                        {opt.requiresExternalServer && (
                          <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                            {opt.configured ? 'URL Terisi' : 'Butuh URL'}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                      {opt.name}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {opt.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Connection Configuration & Switch Panel */}
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Konfigurasi: {driverMeta?.name}
              </h3>
            </div>

            {needsUrl && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {selectedDriver === 'postgres'
                    ? 'Connection String PostgreSQL (opsional jika DATABASE_URL sudah disetel)'
                    : 'Connection URI MySQL / MariaDB (opsional jika MYSQL_URL sudah disetel)'}
                </label>
                <input
                  type="password"
                  value={connectionUrl}
                  onChange={(e) => setConnectionUrl(e.target.value)}
                  placeholder={
                    selectedDriver === 'postgres'
                      ? 'postgres://user:password@postgres:5432/smk_portal'
                      : 'mysql://user:password@mysql:3306/smk_portal'
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono"
                />
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Untuk deployment Docker permanen, disarankan menyetel{' '}
                  <code>
                    {selectedDriver === 'postgres' ? 'DATABASE_URL' : 'MYSQL_URL'}
                  </code>{' '}
                  di <code>docker-compose.yml</code> atau file <code>.env</code>.
                </p>
              </div>
            )}

            {selectedDriver !== 'firestore' && (
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800 dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={migrateCurrentData}
                  onChange={(e) => setMigrateCurrentData(e.target.checked)}
                  className="w-4 h-4 rounded"
                />
                <span>
                  Salin &amp; sinkronkan konten situs yang tampil sekarang ke database{' '}
                  {selectedDriver.toUpperCase()} saat beralih
                </span>
              </label>
            )}

            {testResult && (
              <div
                className={`p-3 rounded-lg text-xs flex items-center gap-2 ${
                  testResult.ok
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                    : 'bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{testResult.msg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-lg text-xs text-red-700 dark:text-red-300">
                {errorMsg}
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                disabled={testing || switching}
                onClick={handleTest}
                className="px-4 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <PlugZap className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{testing ? 'Menguji...' : 'Uji Koneksi'}</span>
              </button>

              <button
                type="button"
                disabled={switching || testing}
                onClick={handleSwitch}
                className="px-4 py-2 text-xs font-semibold bg-slate-900 dark:bg-blue-600 text-white rounded-lg hover:bg-slate-800 dark:hover:bg-blue-700 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Database className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {switching
                    ? 'Mengaktifkan...'
                    : `Aktifkan ${selectedDriver.toUpperCase()}`}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
