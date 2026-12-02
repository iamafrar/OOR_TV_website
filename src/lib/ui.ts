/**
 * ─────────────────────────────────────────────────────────────
 *  ALL interface text of the public website lives here (English).
 *  Change any label freely — keep the keys the same.
 *
 *  Articles, videos and pages are NOT translated: they are shown in
 *  whatever language the writer typed them in.
 * ─────────────────────────────────────────────────────────────
 */
export const ui = {
  // header & navigation
  home: 'Home',
  menu: 'Menu',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  sections: 'Sections',
  search: 'Search',
  searchPlaceholder: 'Search news…',
  closeSearch: 'Close search',
  skipToContent: 'Skip to main content',
  mainNavigation: 'Main navigation',
  live: 'Live',
  sriLankaTime: 'Sri Lanka time (UTC+05:30)',
  sriLankaTimeShort: 'Sri Lanka',
  watchLive: 'Watch live',

  // breaking ticker
  breaking: 'Breaking',
  breakingNews: 'Breaking news',

  // homepage
  topStories: 'Top stories',
  latestNews: 'Latest news',
  featured: 'Featured',
  mostRead: 'Most read',
  watch: 'Watch',
  videos: 'Videos',
  viewAll: 'View all',
  more: 'More',
  noArticles: 'No news yet. Check back soon.',

  // videos
  playVideo: 'Play video',
  closeVideo: 'Close video',
  watchOnYouTube: 'Watch on YouTube',

  // social
  followUs: 'Follow us',
  followUsText: 'Get breaking news, videos and live streams on your favourite app.',
  subscribe: 'Subscribe',
  follow: 'Follow',

  // article
  by: 'By',
  published: 'Published',
  updated: 'Updated',
  share: 'Share',
  shareOn: 'Share on',
  copyLink: 'Copy link',
  linkCopied: 'Link copied',
  tags: 'Tags',
  related: 'Related news',
  moreFromAuthor: 'More from this author',
  watchOnYouTubeBox: 'Watch more on our YouTube channel',
  followBoxText: 'Follow Oor TV for the latest news from Kalpitiya and beyond.',

  // listing pages
  page: 'Page',
  previous: 'Previous',
  next: 'Next',
  resultsFor: 'Results for',
  noResults: 'No articles matched your search.',
  searchHint: 'Search headlines and summaries in any language.',
  articlesBy: 'Articles by',
  taggedWith: 'Tagged',

  // ads
  advertisement: 'Advertisement',

  // footer
  about: 'About us',
  contact: 'Contact us',
  advertise: 'Advertise with us',
  privacy: 'Privacy policy',
  quickLinks: 'Quick links',
  allRightsReserved: 'All rights reserved.',

  // contact form
  contactTitle: 'Contact us',
  contactIntro: 'Send us a news tip, a correction or an advertising enquiry. We read every message.',
  yourName: 'Your name',
  email: 'Email',
  phone: 'Phone (optional)',
  subject: 'Subject',
  message: 'Message',
  messageType: 'Type of message',
  typeGeneral: 'News tip / general',
  typeAdvertising: 'Advertising',
  typeCorrection: 'Correction',
  send: 'Send message',
  sending: 'Sending…',
  messageSent: 'Thank you! Your message has been sent.',

  // 404
  notFoundTitle: 'Page not found',
  notFoundText: 'The page you are looking for may have been moved or deleted.',
  backHome: 'Back to the homepage',
} as const

export type UiKey = keyof typeof ui
