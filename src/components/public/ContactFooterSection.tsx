import { ArrowRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { ThemeConceptMeta } from '../../config/themes';
import { HomeSection, SiteConfig } from '../../types/school';
import { RevealBlock, StaggerCard } from './MotionPrimitives';

interface ContactFooterSectionProps {
  section?: HomeSection;
  showContactSection: boolean;
  config: SiteConfig;
  theme: ThemeConceptMeta;
  onOpenPpdb: () => void;
}

export function ContactFooterSection({
  section,
  showContactSection,
  config,
  theme,
  onOpenPpdb,
}: ContactFooterSectionProps) {
  return (
    <>
      {showContactSection && section && (
        <section
          id="sec-contact"
          className={`py-14 sm:py-20 px-4 sm:px-6 lg:px-8 border-t ${theme.dividerClass}`}
        >
          <div className="max-w-7xl mx-auto">
            <RevealBlock
              config={config}
              index={0}
              className={`p-7 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center ${theme.cardAltClass}`}
            >
              <div className="lg:col-span-7 space-y-4">
                <p className={`text-xs font-semibold uppercase tracking-wider ${theme.textMuted}`}>
                  {config.ppdbStatus}
                </p>
                <h2 className={`text-2xl sm:text-4xl font-bold text-balance ${theme.headingFontClass}`}>
                  {section.title}
                </h2>
                {section.subtitle && (
                  <p className={`text-base leading-relaxed max-w-2xl ${theme.textMuted}`}>
                    {section.subtitle}
                  </p>
                )}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={onOpenPpdb}
                    className={`px-6 py-3 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer ${theme.buttonPrimaryClass}`}
                  >
                    <span>Kirim Formulir Konsultasi PPDB</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <StaggerCard config={config} index={1} className={`lg:col-span-5 p-6 space-y-4 text-sm ${theme.cardClass}`}>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 shrink-0 mt-1 opacity-75" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Alamat Kampus</p>
                    <p className={theme.textMuted}>{config.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 shrink-0 mt-1 opacity-75" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Telepon Tata Usaha</p>
                    <p className={`tabular-nums ${theme.textMuted}`}>{config.phone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 shrink-0 mt-1 opacity-75" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Pos-el Resmi</p>
                    <p className={theme.textMuted}>{config.email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 shrink-0 mt-1 opacity-75" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Jam Operasional</p>
                    <p className={theme.textMuted}>{config.operatingHours}</p>
                  </div>
                </div>
              </StaggerCard>
            </RevealBlock>
          </div>
        </section>
      )}

      <footer className={`py-10 px-4 sm:px-6 lg:px-8 border-t ${theme.dividerClass}`}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm">
          <div>
            <p className={`font-bold ${theme.headingFontClass}`}>{config.schoolName}</p>
            <p className={`text-xs mt-1 ${theme.textMuted}`}>
              NPSN {config.npsn} · {config.accreditation} · {config.address}
            </p>
          </div>
          <p className={`text-xs ${theme.textMuted}`}>
            © {new Date().getFullYear()} {config.schoolName}. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </footer>
    </>
  );
}
