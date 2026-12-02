import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Container } from '@/components/site/Container'
import { langAttrs } from '@/lib/languages'
import { links } from '@/lib/links'
import { decodeSlug } from '@/lib/params'
import { getPageBySlug } from '@/lib/queries'
import { pageMetadata } from '@/lib/seo'
import { getSettings } from '@/lib/settings'
import { stripHtml } from '@/lib/text'

/** Pages created in Admin → Pages (About, Advertise, Privacy Policy, …) live at /<slug>. */
export const revalidate = 60

export function generateStaticParams() {
  return []
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = decodeSlug((await params).slug)
  const [page, settings] = await Promise.all([getPageBySlug(slug), getSettings()])
  if (!page) return {}
  return pageMetadata({
    title: page.title,
    description: page.metaDescription || stripHtml(page.content),
    path: links.page(page.slug),
    settings,
  })
}

export default async function CmsPage({ params }: Props) {
  const slug = decodeSlug((await params).slug)
  const page = await getPageBySlug(slug)
  if (!page) notFound()
  const lang = langAttrs(page.language)

  return (
    <Container className="pt-8">
      <article className="mx-auto max-w-3xl">
        <h1 {...lang} className="font-headline border-t-4 border-navy pt-3 text-3xl font-bold sm:text-4xl">
          {page.title}
        </h1>
        <div {...lang} className="article-body mt-8" dangerouslySetInnerHTML={{ __html: page.content }} />
      </article>
    </Container>
  )
}
