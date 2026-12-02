import type { Role } from '@prisma/client'

/**
 * Who can do what in the admin panel.
 *  ADMIN    — everything, incl. users and site settings
 *  EDITOR   — every article, video, category, page, media item and contact message
 *  REPORTER — writes articles and can edit/publish/delete only their OWN articles;
 *             can upload images and add videos
 */
type UserLike = { id: number; role: Role }

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Admin',
  EDITOR: 'Editor',
  REPORTER: 'Reporter',
}

export const isAdmin = (u: UserLike | null | undefined) => u?.role === 'ADMIN'
export const isEditor = (u: UserLike | null | undefined) => u?.role === 'ADMIN' || u?.role === 'EDITOR'

export const can = {
  manageUsers: isAdmin,
  manageSettings: isAdmin,
  manageCategories: isEditor,
  managePages: isEditor,
  manageMessages: isEditor,
  manageVideos: isEditor,
  deleteMedia: isEditor,
  chooseAuthor: isEditor,
  editAllArticles: isEditor,
  editArticle: (u: UserLike | null | undefined, article: { authorId: number }) =>
    Boolean(u && (isEditor(u) || article.authorId === u.id)),
}
