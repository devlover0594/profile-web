import { useState } from 'react';
import { THEME_CONCEPTS } from '../../config/themes';
import {
  ActivityItem,
  Major,
  NewsArticle,
  SchoolDataState,
  VideoItem,
} from '../../types/school';
import { ActivitiesSection } from './ActivitiesSection';
import { BackgroundLayer } from './BackgroundLayer';
import { ContactFooterSection } from './ContactFooterSection';
import { HeroSection } from './HeroSection';
import { MajorsSection } from './MajorsSection';
import { ScrollProgressBar } from './MotionPrimitives';
import { NewsSection } from './NewsSection';
import { ProfileSection } from './ProfileSection';
import { PublicHeader } from './PublicHeader';
import {
  ActivityDetailModal,
  MajorDetailModal,
  NewsReaderModal,
  PpdbInquiryModal,
  VideoPlayerModal,
} from './PublicModals';
import { TeachersSection } from './TeachersSection';
import { VideosSection } from './VideosSection';
import { UserAccountModal } from './UserAccountModal';

interface PublicSiteProps {
  data: SchoolDataState;
}

export function PublicSite({ data }: PublicSiteProps) {
  const { config, sections, majors, news, videos, activities, teachers } = data;
  const theme = THEME_CONCEPTS[config.themeConcept] || THEME_CONCEPTS.parallax;
  const layoutStyle = config.layoutStyle || 'hero-featured';

  const [selectedMajor, setSelectedMajor] = useState<Major | null>(null);
  const [selectedNews, setSelectedNews] = useState<NewsArticle | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);
  const [selectedActivity, setSelectedActivity] = useState<ActivityItem | null>(null);
  const [ppdbModalOpen, setPpdbModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [ppdbInitialMajor, setPpdbInitialMajor] = useState<string | undefined>(
    undefined
  );

  const orderedVisibleSections = [...sections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const headlineNews = news.find((n) => n.isHeadline) || news[0];
  const contactSection = orderedVisibleSections.find((s) => s.kind === 'contact');

  const openPpdb = (majorName?: string) => {
    setSelectedMajor(null);
    setPpdbInitialMajor(majorName);
    setPpdbModalOpen(true);
  };

  return (
    <div
      data-theme={config.themeConcept}
      data-layout={layoutStyle}
      data-loading-effect={config.animLoadingEffect}
      data-entrance={config.animEntranceEffect}
      data-hero-effect={config.animHeroImageEffect}
      className={`min-h-screen flex flex-col overflow-x-clip transition-colors ${theme.pageBg}`}
    >
      <BackgroundLayer config={config} theme={theme} />

      <ScrollProgressBar
        enabled={config.animScrollProgressEnabled}
        theme={theme}
      />

      <div className="relative z-10">
      <PublicHeader
        schoolName={config.schoolName}
        theme={theme}
        sections={sections}
        onOpenPpdb={() => openPpdb()}
        onOpenAccount={() => setAccountModalOpen(true)}
      />

      <main className="flex-1">
        {orderedVisibleSections.map((sec) => {
          switch (sec.kind) {
            case 'hero':
              return (
                <HeroSection
                  key={sec.id}
                  config={config}
                  theme={theme}
                  layoutStyle={layoutStyle}
                  headlineNews={headlineNews}
                  onOpenPpdb={() => openPpdb()}
                  onSelectNews={setSelectedNews}
                />
              );
            case 'profile':
              return (
                <ProfileSection
                  key={sec.id}
                  section={sec}
                  config={config}
                  theme={theme}
                  layoutStyle={layoutStyle}
                />
              );
            case 'majors':
              return (
                <MajorsSection
                  key={sec.id}
                  section={sec}
                  majors={majors}
                  config={config}
                  theme={theme}
                  layoutStyle={layoutStyle}
                  onSelectMajor={setSelectedMajor}
                />
              );
            case 'news':
              return (
                <NewsSection
                  key={sec.id}
                  section={sec}
                  news={news}
                  config={config}
                  theme={theme}
                  layoutStyle={layoutStyle}
                  onSelectNews={setSelectedNews}
                />
              );
            case 'videos':
              return (
                <VideosSection
                  key={sec.id}
                  section={sec}
                  videos={videos}
                  config={config}
                  theme={theme}
                  layoutStyle={layoutStyle}
                  onSelectVideo={setSelectedVideo}
                />
              );
            case 'activities':
              return (
                <ActivitiesSection
                  key={sec.id}
                  section={sec}
                  activities={activities}
                  config={config}
                  theme={theme}
                  layoutStyle={layoutStyle}
                  onSelectActivity={setSelectedActivity}
                />
              );
            case 'teachers':
              return (
                <TeachersSection
                  key={sec.id}
                  section={sec}
                  teachers={teachers}
                  config={config}
                  theme={theme}
                  layoutStyle={layoutStyle}
                />
              );
            case 'contact':
              return null;
            default:
              return null;
          }
        })}
      </main>

      <ContactFooterSection
        section={contactSection}
        showContactSection={Boolean(contactSection)}
        config={config}
        theme={theme}
        onOpenPpdb={() => openPpdb()}
      />
      </div>

      {selectedMajor && (
        <MajorDetailModal
          major={selectedMajor}
          theme={theme}
          onClose={() => setSelectedMajor(null)}
          onOpenPpdb={(name) => openPpdb(name)}
          onRequireAuth={() => setAccountModalOpen(true)}
        />
      )}

      {selectedNews && (
        <NewsReaderModal
          article={selectedNews}
          theme={theme}
          onClose={() => setSelectedNews(null)}
          onRequireAuth={() => setAccountModalOpen(true)}
        />
      )}

      {selectedVideo && (
        <VideoPlayerModal
          video={selectedVideo}
          theme={theme}
          onClose={() => setSelectedVideo(null)}
        />
      )}

      {selectedActivity && (
        <ActivityDetailModal
          activity={selectedActivity}
          theme={theme}
          onClose={() => setSelectedActivity(null)}
        />
      )}

      {ppdbModalOpen && (
        <PpdbInquiryModal
          majors={majors}
          initialMajor={ppdbInitialMajor}
          theme={theme}
          onClose={() => setPpdbModalOpen(false)}
        />
      )}

      {accountModalOpen && (
        <UserAccountModal
          theme={theme}
          majors={majors}
          news={news}
          onClose={() => setAccountModalOpen(false)}
          onSelectMajor={setSelectedMajor}
          onSelectNews={setSelectedNews}
          onOpenPpdb={(majorName) => openPpdb(majorName)}
        />
      )}
    </div>
  );
}
