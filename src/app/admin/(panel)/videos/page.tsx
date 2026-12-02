import Link from 'next/link'

import { ConfirmButton } from '@/components/admin/ConfirmButton'
import { Notice, PageHeader } from '@/components/admin/PageHeader'
import { btn, cardClass } from '@/components/admin/styles'
import { Pagination } from '@/components/site/Pagination'
import { deleteVideo } from '@/lib/actions/videos'
import { requireUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { formatDateTime } from '@/lib/format'
import { isEditor } from '@/lib/permissions'
import { getYouTubeThumbnail, getYouTubeWatchUrl } from '@/lib/youtube'

export const metadata = { title: 'Videos' }

type Props = { searchParams: Promise<Record<string, string | undefined>> }
const PER_PAGE = 24

export default async function VideosAdminPage({ searchParams }: Props) {
  const user = await requireUser()
  const sp = await searchParams
  const page = Math.max(1, Number(sp.page) || 1)

  const [videos, total] = await Promise.all([
    db.video.findMany({
      orderBy: { publishedAt: 'desc' },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      include: { category: { select: { name: true } }, thumbnail: { select: { url: true } } },
    }),
    db.video.count(),
  ])

  return (
    <>
      {sp.saved && <Notice>Video saved.</Notice>}
      {sp.deleted && <Notice>Video deleted.</Notice>}
      <PageHeader
        title="Videos"
        description="YouTube videos and vlogs shown in the Watch section and on /videos."
        actions={
          <Link href="/admin/videos/new" className={btn.primary}>
            + Add video
          </Link>
        }
      />

      {videos.length === 0 ? (
        <p className={`${cardClass} text-center text-slate-500`}>No videos yet.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((v) => (
            <li key={v.id} className={`${cardClass} p-0`}>
              <img
                src={v.thumbnail?.url || getYouTubeThumbnail(v.youtubeId, 'mqdefault')}
                alt=""
                className="aspect-video w-full rounded-t-lg object-cover"
                loading="lazy"
              />
              <div className="p-4">
                <p dir="auto" className="font-semibold leading-snug">
                  {v.title}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {v.category?.name ? `${v.category.name} · ` : ''}
                  {formatDateTime(v.publishedAt)}
                  {!v.isPublished && <span className="ml-2 rounded bg-slate-200 px-1.5 py-0.5 font-bold text-slate-700">Hidden</span>}
                </p>
                <div className="mt-3 flex gap-1">
                  <a href={getYouTubeWatchUrl(v.youtubeId)} target="_blank" rel="noopener" className={`${btn.small} text-navy-bright hover:bg-slate-100`}>
                    YouTube ↗
                  </a>
                  {isEditor(user) && (
                    <>
                      <Link href={`/admin/videos/${v.id}`} className={`${btn.small} text-slate-700 hover:bg-slate-100`}>
                        Edit
                      </Link>
                      <ConfirmButton action={deleteVideo.bind(null, v.id)} message="Delete this video?" className={`${btn.small} text-breaking hover:bg-red-50`}>
                        Delete
                      </ConfirmButton>
                    </>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} pages={Math.ceil(total / PER_PAGE)} href={(p) => `/admin/videos${p > 1 ? `?page=${p}` : ''}`} />
    </>
  )
}
