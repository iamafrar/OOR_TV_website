import sanitizeHtml from 'sanitize-html'

/**
 * Clean HTML from the rich-text editor before it is saved. Only formatting the editor can
 * produce is kept; scripts, event handlers, styles and unknown iframes are removed.
 */
const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    'p', 'br', 'h2', 'h3', 'h4', 'strong', 'b', 'em', 'i', 'u', 's', 'a', 'ul', 'ol', 'li',
    'blockquote', 'hr', 'img', 'figure', 'figcaption', 'div', 'iframe', 'code', 'pre', 'span',
  ],
  allowedAttributes: {
    '*': ['dir', 'lang'],
    a: ['href', 'target', 'rel'],
    img: ['src', 'alt', 'width', 'height', 'loading', 'decoding'],
    iframe: ['src', 'width', 'height', 'allow', 'allowfullscreen', 'frameborder', 'title', 'loading'],
    div: ['data-youtube-video'],
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowedSchemesByTag: { img: ['http', 'https'] },
  allowProtocolRelative: false,
  allowedIframeHostnames: ['www.youtube.com', 'www.youtube-nocookie.com', 'youtube.com'],
  // drop iframes whose src was removed (non-YouTube embeds)
  exclusiveFilter: (frame) => frame.tag === 'iframe' && !frame.attribs.src,
  transformTags: {
    a: (tagName, attribs) => {
      const external = /^https?:\/\//i.test(attribs.href ?? '')
      return {
        tagName,
        attribs: external ? { ...attribs, target: '_blank', rel: 'noopener noreferrer' } : attribs,
      }
    },
    img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, loading: 'lazy', decoding: 'async' } }),
    iframe: (tagName, attribs) => ({ tagName, attribs: { ...attribs, loading: 'lazy' } }),
    b: 'strong',
    i: 'em',
  },
}

export function sanitizeArticleHtml(html: string | null | undefined): string {
  if (!html) return ''
  const clean = sanitizeHtml(html, OPTIONS).trim()
  // the editor's empty state
  return clean === '<p></p>' || clean === '<p dir="auto"></p>' ? '' : clean
}
