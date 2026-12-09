import type {
  ActivityItem,
  DatabaseDriver,
  DatabaseStatusInfo,
  HomeSection,
  Major,
  MediaItem,
  NewsArticle,
  PpdbInquiry,
  SchoolDataState,
  SiteConfig,
  Teacher,
  VideoItem,
} from '../types/school';

// Held strictly in JS memory (never localStorage or sessionStorage)
let adminBearerToken: string | null = null;

export function getServerAdminToken(): string | null {
  return adminBearerToken;
}

export function setServerAdminToken(token: string | null): void {
  adminBearerToken = token;
}

async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
  includeAuth = false
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (includeAuth && adminBearerToken) {
    headers.set('Authorization', `Bearer ${adminBearerToken}`);
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const isJson = (res.headers.get('content-type') || '').includes('application/json');
  const body = isJson ? ((await res.json()) as Record<string, unknown>) : {};

  if (!res.ok) {
    if (res.status === 401 && includeAuth) {
      adminBearerToken = null;
    }
    const errMsg =
      typeof body.error === 'string'
        ? body.error
        : `Permintaan server gagal (${res.status})`;
    throw new Error(errMsg);
  }

  return body as unknown as T;
}

export interface BootstrapResponse {
  status: DatabaseStatusInfo;
  data: SchoolDataState | null;
  source: string;
}

export async function fetchBootstrap(): Promise<BootstrapResponse | null> {
  try {
    const res = await fetch('/api/bootstrap', {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) return null;
    return (await res.json()) as BootstrapResponse;
  } catch {
    return null;
  }
}

export interface ServerAuthStatusResponse extends DatabaseStatusInfo {
  authenticated: boolean;
}

export async function fetchServerAuthStatus(): Promise<ServerAuthStatusResponse> {
  return apiRequest<ServerAuthStatusResponse>('/api/auth/status', {}, true);
}

export async function claimServerAdminPassword(password: string): Promise<string> {
  const res = await apiRequest<{ token: string }>('/api/auth/claim', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
  adminBearerToken = res.token;
  return res.token;
}

export async function loginServerAdminPassword(password: string): Promise<string> {
  const res = await apiRequest<{ token: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
  adminBearerToken = res.token;
  return res.token;
}

export async function testServerDatabaseConnection(
  driver: DatabaseDriver,
  connectionUrl?: string
): Promise<{ ok: boolean; message: string }> {
  return apiRequest<{ ok: boolean; message: string }>(
    '/api/admin/database/test',
    {
      method: 'POST',
      body: JSON.stringify({ driver, connectionUrl }),
    },
    true
  );
}

export async function switchServerDatabase(params: {
  driver: DatabaseDriver;
  connectionUrl?: string;
  migrateCurrentData?: boolean;
  currentData?: SchoolDataState;
}): Promise<{ status: DatabaseStatusInfo; data: SchoolDataState | null }> {
  return apiRequest<{ status: DatabaseStatusInfo; data: SchoolDataState | null }>(
    '/api/admin/database/switch',
    {
      method: 'POST',
      body: JSON.stringify(params),
    },
    true
  );
}

export async function saveSiteConfigToServer(config: SiteConfig): Promise<void> {
  await apiRequest('/api/admin/config', {
    method: 'PUT',
    body: JSON.stringify(config),
  }, true);
}

export async function saveSectionsToServer(sections: HomeSection[]): Promise<void> {
  await apiRequest('/api/admin/sections', {
    method: 'PUT',
    body: JSON.stringify({ sections }),
  }, true);
}

export async function deleteSectionFromServer(id: string): Promise<void> {
  await apiRequest(`/api/admin/sections/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  }, true);
}

export async function upsertMajorToServer(major: Major): Promise<void> {
  await apiRequest(`/api/admin/majors/${encodeURIComponent(major.id)}`, {
    method: 'PUT',
    body: JSON.stringify(major),
  }, true);
}

export async function reorderMajorsOnServer(items: Major[]): Promise<void> {
  await apiRequest('/api/admin/majors-reorder', {
    method: 'PUT',
    body: JSON.stringify({ items }),
  }, true);
}

export async function deleteMajorFromServer(id: string): Promise<void> {
  await apiRequest(`/api/admin/majors/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  }, true);
}

export async function upsertNewsToServer(item: NewsArticle): Promise<void> {
  await apiRequest(`/api/admin/news/${encodeURIComponent(item.id)}`, {
    method: 'PUT',
    body: JSON.stringify(item),
  }, true);
}

export async function reorderNewsOnServer(items: NewsArticle[]): Promise<void> {
  await apiRequest('/api/admin/news-reorder', {
    method: 'PUT',
    body: JSON.stringify({ items }),
  }, true);
}

export async function deleteNewsFromServer(id: string): Promise<void> {
  await apiRequest(`/api/admin/news/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  }, true);
}

export async function upsertVideoToServer(item: VideoItem): Promise<void> {
  await apiRequest(`/api/admin/videos/${encodeURIComponent(item.id)}`, {
    method: 'PUT',
    body: JSON.stringify(item),
  }, true);
}

export async function reorderVideosOnServer(items: VideoItem[]): Promise<void> {
  await apiRequest('/api/admin/videos-reorder', {
    method: 'PUT',
    body: JSON.stringify({ items }),
  }, true);
}

export async function deleteVideoFromServer(id: string): Promise<void> {
  await apiRequest(`/api/admin/videos/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  }, true);
}

export async function upsertActivityToServer(item: ActivityItem): Promise<void> {
  await apiRequest(`/api/admin/activities/${encodeURIComponent(item.id)}`, {
    method: 'PUT',
    body: JSON.stringify(item),
  }, true);
}

export async function reorderActivitiesOnServer(items: ActivityItem[]): Promise<void> {
  await apiRequest('/api/admin/activities-reorder', {
    method: 'PUT',
    body: JSON.stringify({ items }),
  }, true);
}

export async function deleteActivityFromServer(id: string): Promise<void> {
  await apiRequest(`/api/admin/activities/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  }, true);
}

export async function upsertTeacherToServer(item: Teacher): Promise<void> {
  await apiRequest(`/api/admin/teachers/${encodeURIComponent(item.id)}`, {
    method: 'PUT',
    body: JSON.stringify(item),
  }, true);
}

export async function reorderTeachersOnServer(items: Teacher[]): Promise<void> {
  await apiRequest('/api/admin/teachers-reorder', {
    method: 'PUT',
    body: JSON.stringify({ items }),
  }, true);
}

export async function deleteTeacherFromServer(id: string): Promise<void> {
  await apiRequest(`/api/admin/teachers/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  }, true);
}

export async function uploadMediaToServer(file: File): Promise<MediaItem> {
  const form = new FormData();
  form.append('file', file);
  const res = await apiRequest<{ item: MediaItem }>(
    '/api/admin/media/upload',
    {
      method: 'POST',
      body: form,
    },
    true
  );
  return res.item;
}

export async function upsertMediaToServer(item: MediaItem): Promise<void> {
  await apiRequest(`/api/admin/media/${encodeURIComponent(item.id)}`, {
    method: 'PUT',
    body: JSON.stringify(item),
  }, true);
}

export async function deleteMediaFromServer(id: string): Promise<void> {
  await apiRequest(`/api/admin/media/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  }, true);
}

export async function submitPpdbInquiryToServer(input: {
  ownerUid?: string;
  studentName: string;
  email: string;
  phone: string;
  targetMajor: string;
  message: string;
}): Promise<string> {
  const res = await apiRequest<{ id: string }>('/api/inquiries', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return res.id;
}

export async function loadInquiriesFromServer(): Promise<PpdbInquiry[]> {
  const res = await apiRequest<{ items: PpdbInquiry[] }>(
    '/api/admin/inquiries',
    {},
    true
  );
  return res.items;
}

export async function updateInquiryStatusOnServer(
  id: string,
  status: PpdbInquiry['status']
): Promise<void> {
  await apiRequest(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  }, true);
}

export async function deleteInquiryFromServer(id: string): Promise<void> {
  await apiRequest(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  }, true);
}

export async function seedAllToServer(data: SchoolDataState): Promise<void> {
  await apiRequest('/api/admin/seed', {
    method: 'POST',
    body: JSON.stringify(data),
  }, true);
}
