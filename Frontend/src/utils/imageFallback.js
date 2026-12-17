/**
 * Global image fallback for the whole app (user, vendor, worker, admin).
 *
 * - An <img> that fails to load (dead URL, 404, blocked) gets a neutral placeholder.
 * - An <img> rendered without a src (e.g. a service with no icon in the DB) gets the
 *   placeholder too, instead of the browser's broken-image icon.
 *
 * Components with their own onError (e.g. Logo) still win: they run after this and
 * can set a different src.
 */
export const IMAGE_PLACEHOLDER = '/image-placeholder.svg';

const applyFallback = (img) => {
  if (!img || img.dataset.fallbackApplied) return;
  img.dataset.fallbackApplied = '1';
  img.src = IMAGE_PLACEHOLDER;
};

const fixMissingSrc = (img) => {
  // Lazy images (OptimizedImage) keep the real URL in data-src until visible: leave them alone
  if (img.hasAttribute('data-src')) return;
  const src = img.getAttribute('src');
  if (!src || !src.trim() || src === 'null' || src === 'undefined') applyFallback(img);
};

export const installImageFallback = () => {
  if (typeof window === 'undefined' || window.__imageFallbackInstalled) return;
  window.__imageFallbackInstalled = true;

  // 'error' does not bubble, so listen in the capture phase
  document.addEventListener(
    'error',
    (e) => {
      const el = e.target;
      if (el && el.tagName === 'IMG') applyFallback(el);
    },
    true
  );

  // Images inserted without a src never fire 'error'
  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === 'attributes' && m.target.tagName === 'IMG') {
        fixMissingSrc(m.target);
        continue;
      }
      m.addedNodes.forEach((node) => {
        if (node.nodeType !== 1) return;
        if (node.tagName === 'IMG') fixMissingSrc(node);
        else node.querySelectorAll?.('img').forEach(fixMissingSrc);
      });
    }
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['src'],
  });
};
