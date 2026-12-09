import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { DEFAULT_SCHOOL_DATA } from '../data/seedData';
import {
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
import { normalizeSiteConfig } from '../utils/animationHelpers';
import { db, handleFirestoreError, OperationType } from './firebase';
import { fetchBootstrap, submitPpdbInquiryToServer } from './serverApi';

const LOCAL_PREVIEW_STORAGE_KEY = 'bakti_nusantara_local_cms_v1';

let activeDatabaseDriver: DatabaseDriver = 'firestore';

export function setActiveDatabaseDriver(driver: DatabaseDriver): void {
  activeDatabaseDriver = driver;
}

export function getActiveDatabaseDriver(): DatabaseDriver {
  return activeDatabaseDriver;
}

function clip(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function loadLocalPreviewData(): SchoolDataState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LOCAL_PREVIEW_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SchoolDataState;
  } catch {
    return null;
  }
}

export function saveLocalPreviewData(data: SchoolDataState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_PREVIEW_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota errors in private browsing
  }
}

export function clearLocalPreviewData(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LOCAL_PREVIEW_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export async function loadSchoolData(): Promise<{
  data: SchoolDataState;
  source: 'firestore' | 'server' | 'seed' | 'local-preview';
  status: DatabaseStatusInfo | null;
}> {
  const bootstrap = await fetchBootstrap();
  const bootstrapStatus = bootstrap?.status ?? null;
  if (bootstrapStatus) {
    activeDatabaseDriver = bootstrapStatus.driver;
  }

  const localOverride = loadLocalPreviewData();
  if (localOverride) {
    return {
      data: {
        ...localOverride,
        config: normalizeSiteConfig(localOverride.config, DEFAULT_SCHOOL_DATA.config),
        media: Array.isArray(localOverride.media) ? localOverride.media : [],
      },
      source: 'local-preview',
      status: bootstrapStatus,
    };
  }

  if (bootstrapStatus && bootstrapStatus.driver !== 'firestore' && bootstrap?.data) {
    return {
      data: {
        ...bootstrap.data,
        config: normalizeSiteConfig(bootstrap.data.config, DEFAULT_SCHOOL_DATA.config),
        media: Array.isArray(bootstrap.data.media) ? bootstrap.data.media : [],
      },
      source: 'server',
      status: bootstrapStatus,
    };
  }

  try {
    const configSnap = await getDoc(doc(db, 'site_config', 'main'));
    if (!configSnap.exists()) {
      return { data: DEFAULT_SCHOOL_DATA, source: 'seed', status: bootstrapStatus };
    }

    const [
      sectionsSnap,
      majorsSnap,
      newsSnap,
      videosSnap,
      activitiesSnap,
      teachersSnap,
      mediaSnap,
    ] = await Promise.all([
      getDocs(query(collection(db, 'sections'), orderBy('order', 'asc'), limit(20))),
      getDocs(query(collection(db, 'majors'), orderBy('order', 'asc'), limit(30))),
      getDocs(query(collection(db, 'news'), orderBy('order', 'asc'), limit(50))),
      getDocs(query(collection(db, 'videos'), orderBy('order', 'asc'), limit(30))),
      getDocs(query(collection(db, 'activities'), orderBy('order', 'asc'), limit(30))),
      getDocs(query(collection(db, 'teachers'), orderBy('order', 'asc'), limit(120))),
      getDocs(query(collection(db, 'media'), limit(100))),
    ]);

    const configData = configSnap.data() as Omit<SiteConfig, 'updatedAt'>;

    const sections: HomeSection[] = sectionsSnap.empty
      ? DEFAULT_SCHOOL_DATA.sections
      : sectionsSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<HomeSection, 'id'>),
        }));

    const majors: Major[] = majorsSnap.empty
      ? DEFAULT_SCHOOL_DATA.majors
      : majorsSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Major, 'id'>),
        }));

    const news: NewsArticle[] = newsSnap.empty
      ? DEFAULT_SCHOOL_DATA.news
      : newsSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<NewsArticle, 'id'>),
        }));

    const videos: VideoItem[] = videosSnap.empty
      ? DEFAULT_SCHOOL_DATA.videos
      : videosSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<VideoItem, 'id'>),
        }));

    const activities: ActivityItem[] = activitiesSnap.empty
      ? DEFAULT_SCHOOL_DATA.activities
      : activitiesSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ActivityItem, 'id'>),
        }));

    const teachers: Teacher[] = teachersSnap.empty
      ? DEFAULT_SCHOOL_DATA.teachers
      : teachersSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Teacher, 'id'>),
        }));

    const media: MediaItem[] = mediaSnap.docs.map((d) => {
      const raw = d.data();
      return {
        id: d.id,
        name: String(raw.name || ''),
        kind: (raw.kind as MediaItem['kind']) || 'image',
        url: String(raw.url || ''),
        storagePath: String(raw.storagePath || ''),
        mimeType: String(raw.mimeType || ''),
        sizeBytes: Number(raw.sizeBytes) || 0,
        createdAt: raw.createdAt?.toDate
          ? raw.createdAt.toDate().toLocaleDateString('id-ID')
          : undefined,
      };
    });

      return {
        data: {
          config: normalizeSiteConfig(configData, DEFAULT_SCHOOL_DATA.config),
          sections,
          majors,
          news,
          videos,
          activities,
          teachers,
          media,
        },
        source: 'firestore',
        status: bootstrapStatus,
      };
  } catch (error) {
    console.warn('Fallback ke data default sekolah:', error);
    return { data: DEFAULT_SCHOOL_DATA, source: 'seed', status: bootstrapStatus };
  }
}

function buildConfigPayload(config: SiteConfig) {
  return {
    schoolName: clip(config.schoolName, 120),
    tagline: clip(config.tagline, 200),
    heroTitle: clip(config.heroTitle, 160),
    heroSubtitle: clip(config.heroSubtitle, 500),
    heroImageUrl: clip(config.heroImageUrl, 500),
    npsn: clip(config.npsn, 20),
    accreditation: clip(config.accreditation, 40),
    foundedYear: clip(config.foundedYear, 10),
    principalName: clip(config.principalName, 120),
    principalMessageHtml: clip(config.principalMessageHtml, 15000),
    visionHtml: clip(config.visionHtml, 8000),
    missionHtml: clip(config.missionHtml, 15000),
    address: clip(config.address, 300),
    phone: clip(config.phone, 40),
    email: clip(config.email, 120),
    operatingHours: clip(config.operatingHours, 120),
    ppdbStatus: clip(config.ppdbStatus, 120),
    statStudents: clip(config.statStudents, 30),
    statEmployment: clip(config.statEmployment, 30),
    statPartners: clip(config.statPartners, 30),
    statMajorsCount: clip(config.statMajorsCount, 30),
    themeConcept: config.themeConcept,
    layoutStyle: config.layoutStyle,
    animLoadingEffect: config.animLoadingEffect,
    animEntranceEffect: config.animEntranceEffect,
    animHeroImageEffect: config.animHeroImageEffect,
    animSpeed: config.animSpeed,
    animStaggerEnabled: Boolean(config.animStaggerEnabled),
    animScrollTriggerEnabled: Boolean(config.animScrollTriggerEnabled),
    animCounterEnabled: Boolean(config.animCounterEnabled),
    animHoverLiftEnabled: Boolean(config.animHoverLiftEnabled),
    animScrollProgressEnabled: Boolean(config.animScrollProgressEnabled),
    updatedAt: serverTimestamp(),
  };
}

export async function seedAllToFirestore(data: SchoolDataState): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'site_config', 'main'), buildConfigPayload(data.config));

    for (const sec of data.sections) {
      batch.set(doc(db, 'sections', sec.id), {
        kind: sec.kind,
        title: clip(sec.title, 140),
        subtitle: clip(sec.subtitle, 300),
        visible: sec.visible,
        order: sec.order,
        updatedAt: serverTimestamp(),
      });
    }

    for (const m of data.majors) {
      batch.set(doc(db, 'majors', m.id), {
        code: clip(m.code, 20),
        name: clip(m.name, 140),
        shortSummary: clip(m.shortSummary, 400),
        descriptionHtml: clip(m.descriptionHtml, 25000),
        imageUrl: clip(m.imageUrl, 500),
        headOfProgram: clip(m.headOfProgram, 120),
        careerProspects: clip(m.careerProspects, 400),
        quota: Number(m.quota) || 36,
        order: m.order,
        updatedAt: serverTimestamp(),
      });
    }

    for (const n of data.news) {
      batch.set(doc(db, 'news', n.id), {
        title: clip(n.title, 200),
        summary: clip(n.summary, 500),
        contentHtml: clip(n.contentHtml, 50000),
        category: clip(n.category, 60),
        author: clip(n.author, 120),
        publishedDate: clip(n.publishedDate, 40),
        readTime: clip(n.readTime, 30),
        imageUrl: clip(n.imageUrl, 500),
        isHeadline: Boolean(n.isHeadline),
        order: n.order,
        updatedAt: serverTimestamp(),
      });
    }

    for (const v of data.videos) {
      batch.set(doc(db, 'videos', v.id), {
        title: clip(v.title, 180),
        description: clip(v.description, 500),
        videoUrl: clip(v.videoUrl, 500),
        thumbnailUrl: clip(v.thumbnailUrl, 500),
        duration: clip(v.duration, 20),
        category: clip(v.category, 60),
        order: v.order,
        updatedAt: serverTimestamp(),
      });
    }

    for (const a of data.activities) {
      batch.set(doc(db, 'activities', a.id), {
        name: clip(a.name, 140),
        category: clip(a.category, 60),
        schedule: clip(a.schedule, 120),
        advisor: clip(a.advisor, 120),
        descriptionHtml: clip(a.descriptionHtml, 20000),
        imageUrl: clip(a.imageUrl, 500),
        achievement: clip(a.achievement, 200),
        order: a.order,
        updatedAt: serverTimestamp(),
      });
    }

    for (const t of data.teachers || []) {
      batch.set(doc(db, 'teachers', t.id), {
        name: clip(t.name, 140),
        role: clip(t.role, 120),
        subject: clip(t.subject, 140),
        education: clip(t.education, 120),
        photoUrl: clip(t.photoUrl, 500),
        isStaff: Boolean(t.isStaff),
        order: t.order,
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'site_config/main');
  }
}

export async function saveSiteConfigToFirestore(config: SiteConfig): Promise<void> {
  const path = 'site_config/main';
  try {
    await setDoc(doc(db, 'site_config', 'main'), buildConfigPayload(config));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveSectionsToFirestore(sections: HomeSection[]): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const sec of sections) {
      batch.set(doc(db, 'sections', sec.id), {
        kind: sec.kind,
        title: clip(sec.title, 140),
        subtitle: clip(sec.subtitle, 300),
        visible: sec.visible,
        order: sec.order,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'sections');
  }
}

export async function deleteSectionFromFirestore(id: string): Promise<void> {
  const path = `sections/${id}`;
  try {
    await deleteDoc(doc(db, 'sections', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertMajorToFirestore(major: Major): Promise<void> {
  const path = `majors/${major.id}`;
  try {
    await setDoc(doc(db, 'majors', major.id), {
      code: clip(major.code, 20),
      name: clip(major.name, 140),
      shortSummary: clip(major.shortSummary, 400),
      descriptionHtml: clip(major.descriptionHtml, 25000),
      imageUrl: clip(major.imageUrl, 500),
      headOfProgram: clip(major.headOfProgram, 120),
      careerProspects: clip(major.careerProspects, 400),
      quota: Number(major.quota) || 36,
      order: major.order,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteMajorFromFirestore(id: string): Promise<void> {
  const path = `majors/${id}`;
  try {
    await deleteDoc(doc(db, 'majors', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertNewsToFirestore(item: NewsArticle): Promise<void> {
  const path = `news/${item.id}`;
  try {
    await setDoc(doc(db, 'news', item.id), {
      title: clip(item.title, 200),
      summary: clip(item.summary, 500),
      contentHtml: clip(item.contentHtml, 50000),
      category: clip(item.category, 60),
      author: clip(item.author, 120),
      publishedDate: clip(item.publishedDate, 40),
      readTime: clip(item.readTime, 30),
      imageUrl: clip(item.imageUrl, 500),
      isHeadline: Boolean(item.isHeadline),
      order: item.order,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteNewsFromFirestore(id: string): Promise<void> {
  const path = `news/${id}`;
  try {
    await deleteDoc(doc(db, 'news', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertVideoToFirestore(item: VideoItem): Promise<void> {
  const path = `videos/${item.id}`;
  try {
    await setDoc(doc(db, 'videos', item.id), {
      title: clip(item.title, 180),
      description: clip(item.description, 500),
      videoUrl: clip(item.videoUrl, 500),
      thumbnailUrl: clip(item.thumbnailUrl, 500),
      duration: clip(item.duration, 20),
      category: clip(item.category, 60),
      order: item.order,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteVideoFromFirestore(id: string): Promise<void> {
  const path = `videos/${id}`;
  try {
    await deleteDoc(doc(db, 'videos', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertActivityToFirestore(item: ActivityItem): Promise<void> {
  const path = `activities/${item.id}`;
  try {
    await setDoc(doc(db, 'activities', item.id), {
      name: clip(item.name, 140),
      category: clip(item.category, 60),
      schedule: clip(item.schedule, 120),
      advisor: clip(item.advisor, 120),
      descriptionHtml: clip(item.descriptionHtml, 20000),
      imageUrl: clip(item.imageUrl, 500),
      achievement: clip(item.achievement, 200),
      order: item.order,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteActivityFromFirestore(id: string): Promise<void> {
  const path = `activities/${id}`;
  try {
    await deleteDoc(doc(db, 'activities', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertTeacherToFirestore(item: Teacher): Promise<void> {
  const path = `teachers/${item.id}`;
  try {
    await setDoc(doc(db, 'teachers', item.id), {
      name: clip(item.name, 140),
      role: clip(item.role, 120),
      subject: clip(item.subject, 140),
      education: clip(item.education, 120),
      photoUrl: clip(item.photoUrl, 500),
      isStaff: Boolean(item.isStaff),
      order: item.order,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteTeacherFromFirestore(id: string): Promise<void> {
  const path = `teachers/${id}`;
  try {
    await deleteDoc(doc(db, 'teachers', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitPpdbInquiry(input: {
  ownerUid?: string;
  studentName: string;
  email: string;
  phone: string;
  targetMajor: string;
  message: string;
}): Promise<string> {
  if (activeDatabaseDriver !== 'firestore') {
    return submitPpdbInquiryToServer(input);
  }
  const id = `inq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `inquiries/${id}`;
  try {
    await setDoc(doc(db, 'inquiries', id), {
      ownerUid: clip(input.ownerUid || '', 128),
      studentName: clip(input.studentName, 120),
      email: clip(input.email, 120),
      phone: clip(input.phone, 30),
      targetMajor: clip(input.targetMajor, 120),
      message: clip(input.message, 1000),
      status: 'baru',
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadInquiriesFromFirestore(): Promise<PpdbInquiry[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(50))
    );
    return snap.docs.map((d) => {
      const raw = d.data();
      return {
        id: d.id,
        ownerUid: String(raw.ownerUid || ''),
        studentName: String(raw.studentName || ''),
        email: String(raw.email || ''),
        phone: String(raw.phone || ''),
        targetMajor: String(raw.targetMajor || ''),
        message: String(raw.message || ''),
        status: (raw.status as PpdbInquiry['status']) || 'baru',
        createdAt: raw.createdAt?.toDate
          ? raw.createdAt.toDate().toLocaleDateString('id-ID')
          : 'Baru saja',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'inquiries');
  }
}

export async function updateInquiryStatusInFirestore(
  id: string,
  status: PpdbInquiry['status']
): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await updateDoc(doc(db, 'inquiries', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiryFromFirestore(id: string): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'inquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
