import { useState } from 'react';
import { LogIn, Menu, User as UserIcon, X } from 'lucide-react';
import { ThemeConceptMeta } from '../../config/themes';
import { useFirebaseAuth } from '../../lib/authContext';
import { HomeSection } from '../../types/school';

interface PublicHeaderProps {
  schoolName: string;
  theme: ThemeConceptMeta;
  sections: HomeSection[];
  onOpenPpdb: () => void;
  onOpenAccount: () => void;
}

export function PublicHeader({
  schoolName,
  theme,
  sections,
  onOpenPpdb,
  onOpenAccount,
}: PublicHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { authReady, user, profile } = useFirebaseAuth();

  const navItems: { label: string; href: string; kind: HomeSection['kind'] }[] = [
    { label: 'Profil', href: '#sec-profile', kind: 'profile' },
    { label: 'Kejuruan', href: '#sec-majors', kind: 'majors' },
    { label: 'Berita', href: '#sec-news', kind: 'news' },
    { label: 'Video', href: '#sec-videos', kind: 'videos' },
    { label: 'Kegiatan', href: '#sec-activities', kind: 'activities' },
    { label: 'Guru & Staf', href: '#sec-teachers', kind: 'teachers' },
  ];

  const visibleKinds = new Set(
    sections.filter((s) => s.visible).map((s) => s.kind)
  );
  const activeLinks = navItems.filter((item) => visibleKinds.has(item.kind));

  const shortName =
    (profile?.displayName || user?.displayName || '').trim().split(/\s+/)[0] ||
    'Akun';

  return (
    <header className={`sticky top-0 z-40 transition-colors ${theme.headerClass}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 md:gap-8">
        <a
          href="#top"
          className={`text-sm sm:text-lg font-bold truncate md:whitespace-nowrap md:shrink-0 min-w-0 ${theme.headingFontClass}`}
        >
          {schoolName}
        </a>

        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {activeLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-opacity hover:opacity-80"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {authReady && (
            <button
              type="button"
              onClick={onOpenAccount}
              aria-label={user ? `Akun ${shortName}` : 'Masuk dengan Google'}
              className={`px-2.5 py-1.5 sm:px-3.5 sm:py-2 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${theme.buttonSecondaryClass}`}
            >
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={shortName}
                  className="w-4 h-4 rounded-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : user ? (
                <UserIcon className="w-4 h-4" aria-hidden="true" />
              ) : (
                <LogIn className="w-4 h-4" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {user ? shortName : 'Masuk'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenPpdb}
            className={`px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer ${theme.buttonPrimaryClass}`}
          >
            Info PPDB
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`md:hidden p-2 rounded-lg cursor-pointer shrink-0 ${theme.buttonSecondaryClass}`}
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className={`md:hidden border-t px-4 py-4 space-y-2 ${theme.dividerClass} ${
            theme.isDark ? 'bg-[#0B111B]' : 'bg-white/95 backdrop-blur-md'
          }`}
        >
          {activeLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2.5 px-3 text-sm font-medium rounded-lg hover:bg-black/5"
            >
              {link.label}
            </a>
          ))}
          {authReady && (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAccount();
              }}
              className="w-full text-left py-2.5 px-3 text-sm font-medium rounded-lg hover:bg-black/5 flex items-center gap-2 cursor-pointer"
            >
              {user ? (
                <>
                  <UserIcon className="w-4 h-4" aria-hidden="true" />
                  <span>Akun Saya ({shortName})</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>Masuk dengan Google</span>
                </>
              )}
            </button>
          )}
        </div>
      )}
    </header>
  );
}
