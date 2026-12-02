/** Central place for public URLs. */
const seg = (s: string | null | undefined) => encodeURIComponent(s ?? '')
const withPage = (base: string, page?: number, extra = '') =>
  page && page > 1 ? `${base}?page=${page}${extra}` : extra ? `${base}?${extra.replace(/^&/, '')}` : base

export const links = {
  home: () => '/',
  article: (slug: string) => `/news/${seg(slug)}`,
  category: (slug: string, page?: number) => withPage(`/category/${seg(slug)}`, page),
  tag: (slug: string, page?: number) => withPage(`/tag/${seg(slug)}`, page),
  author: (slug: string, page?: number) => withPage(`/author/${seg(slug)}`, page),
  videos: (page?: number) => withPage('/videos', page),
  search: (q?: string, page?: number) =>
    q ? withPage('/search', page, `&q=${encodeURIComponent(q)}`) : '/search',
  page: (slug: string) => `/${seg(slug)}`,
  contact: () => '/contact',
  latest: (page?: number) => withPage('/latest', page),
}
