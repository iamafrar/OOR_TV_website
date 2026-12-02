import Image from 'next/image'
import Link from 'next/link'

import { formatRelative, toISO } from '@/lib/format'
import { langAttrs } from '@/lib/languages'
import { links } from '@/lib/links'
import type { CardArticle } from '@/lib/queries'
import { SITE } from '@/lib/site'
import { ClockIcon, PlayIcon } from '../icons'

export type CardVariant = 'hero' | 'standard' | 'compact' | 'text'

type Props = {
  article: CardArticle
  variant?: CardVariant
  priority?: boolean
  showCategory?: boolean
  showExcerpt?: boolean
  headingLevel?: 'h2' | 'h3' | 'h4'
  /** next/image `sizes` hint so phones don't download desktop-sized images */
  sizes?: string
  className?: string
}

const TITLE: Record<CardVariant, string> = {
  hero: 'text-2xl sm:text-3xl lg:text-[34px] font-bold leading-tight',
  standard: 'text-[17px] font-bold leading-snug',
  compact: 'text-[15px] font-bold leading-snug',
  text: 'text-base font-bold leading-snug',
}

export function CategoryLabel({ category }: { category: CardArticle['category'] }) {
  if (!category) return null
  return (
    <span className="text-xs font-black uppercase tracking-wider" style={{ color: category.color }}>
      {category.name}
    </span>
  )
}

export function ArticleTime({ date, className = '' }: { date: Date | null; className?: string }) {
  if (!date) return null
  return (
    <time dateTime={toISO(date)} className={`inline-flex items-center gap-1 text-xs text-muted ${className}`}>
      <ClockIcon />
      {formatRelative(date)}
    </time>
  )
}

/**
 * Article card. The headline link is stretched over the whole card (::after), so each card is one
 * tab stop. Headline and summary get lang/dir from the article, so Tamil, Sinhala, Arabic… all
 * render correctly (Arabic/Urdu right-to-left) inside the English interface.
 */
export function NewsCard({
  article,
  variant = 'standard',
  priority = false,
  showCategory = true,
  showExcerpt = false,
  headingLevel: Heading = 'h3',
  sizes,
  className = '',
}: Props) {
  const href = links.article(article.slug)
  const lang = langAttrs(article.language)
  const image = article.featuredImage

  const media =
    variant === 'text' ? null : (
      <div
        className={`relative shrink-0 overflow-hidden bg-navy ${
          variant === 'compact' ? 'aspect-[4/3] w-28 sm:w-32' : 'aspect-video w-full'
        }`}
      >
        {image ? (
          <Image
            src={image.url}
            alt={image.alt || ''}
            fill
            priority={priority}
            sizes={sizes ?? (variant === 'compact' ? '128px' : '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw')}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex size-full items-center justify-center">
            <Image src={SITE.logo} alt="" width={56} height={56} className="rounded-full opacity-50" />
          </div>
        )}
        {article.youtubeUrl && (
          <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-sm bg-black/75 px-1.5 py-1 text-white">
            <PlayIcon size={14} />
            <span className="sr-only">Video</span>
          </span>
        )}
      </div>
    )

  const body = (
    <div className={`min-w-0 flex-1 ${variant === 'compact' || variant === 'text' ? '' : 'pt-3'}`}>
      {showCategory && <CategoryLabel category={article.category} />}
      <Heading {...lang} className={`${TITLE[variant]} mt-1 text-ink group-hover:text-navy-bright font-headline`}>
        <Link href={href} className="after:absolute after:inset-0 focus-visible:underline">
          {article.title}
        </Link>
      </Heading>
      {showExcerpt && article.excerpt && (
        <p {...lang} className={`mt-2 text-muted ${variant === 'hero' ? 'text-base sm:text-lg line-clamp-3' : 'text-[15px] line-clamp-3'}`}>
          {article.excerpt}
        </p>
      )}
      <ArticleTime date={article.publishedAt} className="mt-2" />
    </div>
  )

  return (
    <article className={`group relative ${variant === 'compact' ? 'flex gap-3' : 'flex flex-col'} ${className}`}>
      {media}
      {body}
    </article>
  )
}
