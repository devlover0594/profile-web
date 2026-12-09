import { GraduationCap, Users } from 'lucide-react';
import { ThemeConceptMeta } from '../../config/themes';
import { HomeSection, LayoutStyle, SiteConfig, Teacher } from '../../types/school';
import { SmartImage } from '../common/SmartImage';
import { RevealBlock, StaggerCard } from './MotionPrimitives';

interface TeachersSectionProps {
  section: HomeSection;
  teachers: Teacher[];
  config: SiteConfig;
  theme: ThemeConceptMeta;
  layoutStyle: LayoutStyle;
}

export function TeachersSection({
  section,
  teachers,
  config,
  theme,
}: TeachersSectionProps) {
  const sorted = [...teachers].sort((a, b) => a.order - b.order);

  return (
    <section
      id="sec-teachers"
      className={`py-14 sm:py-20 px-4 sm:px-6 lg:px-8 border-t ${theme.dividerClass}`}
    >
      <div className="max-w-7xl mx-auto">
        <RevealBlock
          config={config}
          index={0}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10"
        >
          <div className="max-w-2xl">
            <p className={`text-xs font-semibold uppercase tracking-wider mb-2 ${theme.textMuted}`}>
              Tenaga Pendidik & Kependidikan
            </p>
            <h2 className={`text-2xl sm:text-4xl font-bold text-balance ${theme.headingFontClass}`}>
              {section.title}
            </h2>
            {section.subtitle && (
              <p className={`mt-3 text-base leading-relaxed ${theme.textMuted}`}>
                {section.subtitle}
              </p>
            )}
          </div>
          <div className={`inline-flex items-center gap-2 text-sm font-medium ${theme.textMuted}`}>
            <Users className="w-4 h-4" aria-hidden="true" />
            <span>{sorted.length} Guru & Staf</span>
          </div>
        </RevealBlock>

        {sorted.length === 0 ? (
          <div className={`p-8 text-center ${theme.cardClass}`}>
            <p className={`text-sm ${theme.textMuted}`}>
              Belum ada data guru dan staf yang ditambahkan.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
            {sorted.map((teacher, idx) => (
              <StaggerCard
                key={teacher.id}
                config={config}
                index={idx}
                className={`overflow-hidden flex flex-col ${theme.cardClass}`}
              >
                <div className="aspect-[4/5] overflow-hidden">
                  <SmartImage
                    src={teacher.photoUrl}
                    alt={teacher.name}
                    imageEffect={config.animHeroImageEffect}
                    fallbackLabel={teacher.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 sm:p-5 flex-1 flex flex-col">
                  <span
                    className={`inline-flex items-center gap-1 self-start text-[11px] font-semibold uppercase tracking-wide mb-2 px-2 py-0.5 rounded-md ${
                      teacher.isStaff
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                        : 'bg-sky-100 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300'
                    }`}
                  >
                    {teacher.isStaff ? (
                      <Users className="w-3 h-3" aria-hidden="true" />
                    ) : (
                      <GraduationCap className="w-3 h-3" aria-hidden="true" />
                    )}
                    {teacher.isStaff ? 'Staf' : 'Guru'}
                  </span>
                  <h3 className={`text-base font-bold leading-snug ${theme.headingFontClass}`}>
                    {teacher.name}
                  </h3>
                  <p className={`text-sm mt-0.5 ${theme.textMuted}`}>{teacher.role}</p>
                  {teacher.subject && (
                    <p className={`text-xs mt-2 ${theme.textMuted}`}>{teacher.subject}</p>
                  )}
                  {teacher.education && (
                    <p className={`text-xs mt-1 opacity-80 ${theme.textMuted}`}>
                      {teacher.education}
                    </p>
                  )}
                </div>
              </StaggerCard>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
