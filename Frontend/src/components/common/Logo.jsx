import React, { forwardRef } from 'react';
import { useBranding } from '../../context/BrandingContext';
import { BRAND_NAME, resolveLogoUrl } from '../../config/brand';

/**
 * Centralized Logo Component
 * Usage: <Logo className="h-8 w-auto" />
 * The K2 Pure logo already contains the brand name, so only the image is rendered.
 * Supports ref for animations
 */
const Logo = forwardRef(({ className = "h-8 w-auto", darkTheme = false, ...props }, ref) => {
  const { branding } = useBranding();
  const src = resolveLogoUrl(branding?.appLogo);

  return (
    <div ref={ref} className={`flex items-center w-fit ${className}`} {...props}>
      <img
        src={src}
        alt={`${branding?.appName || BRAND_NAME} logo`}
        className={`h-full w-auto object-contain shrink-0 rounded-lg ${darkTheme ? 'bg-white p-0.5 shadow-md' : ''}`}
        onError={(e) => {
          // Broken custom logo URL -> fall back to the bundled K2 Pure logo
          if (!e.currentTarget.dataset.fallback) {
            e.currentTarget.dataset.fallback = '1';
            e.currentTarget.src = resolveLogoUrl();
          }
        }}
      />
    </div>
  );
});

Logo.displayName = 'Logo';

export default Logo;
