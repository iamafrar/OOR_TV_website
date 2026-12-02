import type { Metadata } from 'next'

import { YouTubeIcon } from '@/components/icons'
import { Container } from '@/components/site/Container'
import { Pagination } from '@/components/site/Pagination'
import { VideoGallery } from '@/components/site/VideoGallery'
import { links } from '@/lib/links'
import { getPage } from '@/lib/params'
import { getVideos } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'
import { getSettings } from '@/lib/settings'
import { ui } from '@/lib/ui'
import { toVideoItem } from '@/lib/videos'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings()
  return pageMetadata({ title: ui.videos, description: `Videos and vlogs from ${settings.siteName}.`, path: links.videos(), settings })
}

export default async function VideosPage({ searchParams }: Props) {
  const page = getPage(await searchParams)
  const [result, settings] = await Promise.all([getVideos(page, 12), getSettings()])

  return (
    <Container className="pt-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-t-4 border-breaking pt-3">
        <div>
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{ui.videos}</h1>
          <p className="mt-2 text-muted">Videos and vlogs from {settings.siteName}.</p>
        </div>
        {settings.youtubeUrl && (
          <a
            href={settings.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-breaking px-4 py-2.5 font-bold text-white hover:bg-[#b81f18]"
          >
            <YouTubeIcon size={20} /> {ui.subscribe}
          </a>
        )}
      </header>

      <div className="mt-8">
        {result.items.length ? (
          <VideoGallery videos={result.items.map(toVideoItem)} tone="light" columns={3} />
        ) : (
          <p className="py-16 text-center text-muted">{ui.noArticles}</p>
        )}
      </div>
      <Pagination page={result.page} pages={result.pages} href={(p) => links.videos(p)} />
    </Container>
  )
}
