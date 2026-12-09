import { resolveBackground } from '../../config/backgrounds';
import { ThemeConceptMeta } from '../../config/themes';
import { SiteConfig } from '../../types/school';

interface BackgroundLayerProps {
  config: SiteConfig;
  theme: ThemeConceptMeta;
}

/**
 * Fixed, full-viewport decorative background rendered behind the page content.
 * Returns nothing for the "theme" style so the base theme background shows.
 */
export function BackgroundLayer({ config, theme }: BackgroundLayerProps) {
  const resolved = resolveBackground(config, theme);
  if (!resolved) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-0 pointer-events-none ${resolved.className}`}
      style={resolved.style}
    />
  );
}
