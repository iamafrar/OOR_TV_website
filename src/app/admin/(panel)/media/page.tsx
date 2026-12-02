import { ConfirmButton } from '@/components/admin/ConfirmButton'
import { MediaUploader } from '@/components/admin/MediaUploader'
import { Notice, PageHeader } from '@/components/admin/PageHeader'
import { btn, cardClass, inputClass } from '@/components/admin/styles'
import { Pagination } from '@/components/site/Pagination'
import { deleteMedia, updateMediaAlt } from '@/lib/actions/media'
import { requireUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { formatBytes, formatShortDate } from '@/lib/format'
import { can } from '@/lib/permissions'

export const metadata = { title: 'Media library' }

type Props = { searchParams: Promise<Record<string, string | undefined>> }
const PER_PAGE = 30

export default async function MediaPage({ searchParams }: Props) {
  const user = await requireUser()
  const sp = await searchParams
  const page = Math.max(1, Number(sp.page) || 1)
  const q = (sp.q ?? '').trim()
  const where = q ? { OR: [{ alt: { contains: q } }, { filename: { contains: q } }] } : {}

  const [items, total] = await Promise.all([
    db.media.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      include: { _count: { select: { articleImages: true } } },
    }),
    db.media.count({ where }),
  ])

  return (
    <>
      {sp.deleted && <Notice>Image deleted.</Notice>}
      <PageHeader
        title="Media library"
        description="Images are resized and converted to WebP automatically. Good descriptions help blind readers and Google."
        actions={<MediaUploader />}
      />

      <form method="get" className="mb-5 flex max-w-lg gap-2">
        <input name="q" defaultValue={q} dir="auto" placeholder="Search descriptions or file names" aria-label="Search images" className={`${inputClass} mt-0`} />
        <button type="submit" className={btn.secondary}>
          Search
        </button>
      </form>

      {items.length === 0 ? (
        <p className={`${cardClass} text-center text-slate-500`}>No images yet.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {items.map((m) => (
            <li key={m.id} className={`${cardClass} p-0`}>
              <a href={m.url} target="_blank" rel="noopener">
                <img src={m.url} alt={m.alt} loading="lazy" className="aspect-video w-full rounded-t-lg bg-slate-100 object-cover" />
              </a>
              <div className="space-y-2 p-3">
                <form action={updateMediaAlt.bind(null, m.id)} className="flex gap-1">
                  <input
                    name="alt"
                    defaultValue={m.alt}
                    dir="auto"
                    aria-label="Image description"
                    placeholder="Describe the image"
                    className="min-w-0 flex-1 rounded border border-slate-300 px-2 py-1 text-xs"
                  />
                  <button type="submit" className={`${btn.small} bg-slate-100 hover:bg-slate-200`}>
                    Save
                  </button>
                </form>
                <p className="text-[11px] text-slate-500">
                  {m.width}×{m.height} · {formatBytes(m.size)} · {formatShortDate(m.createdAt)}
                  {m._count.articleImages > 0 && ` · used in ${m._count.articleImages}`}
                </p>
                <div className="flex gap-1">
                  <CopyUrl url={m.url} />
                  {can.deleteMedia(user) && (
                    <ConfirmButton
                      action={deleteMedia.bind(null, m.id)}
                      message={
                        m._count.articleImages > 0
                          ? `This image is used by ${m._count.articleImages} article(s). Delete it anyway?`
                          : 'Delete this image?'
                      }
                      className={`${btn.small} text-breaking hover:bg-red-50`}
                    >
                      Delete
                    </ConfirmButton>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination
        page={page}
        pages={Math.ceil(total / PER_PAGE)}
        href={(p) => `/admin/media?${new URLSearchParams({ ...(q ? { q } : {}), ...(p > 1 ? { page: String(p) } : {}) })}`}
      />
    </>
  )
}

function CopyUrl({ url }: { url: string }) {
  return (
    <a href={url} target="_blank" rel="noopener" className={`${btn.small} text-navy-bright hover:bg-slate-100`}>
      Open
    </a>
  )
}
