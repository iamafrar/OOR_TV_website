import { PrismaClient } from '@prisma/client'

/**
 * One Prisma client per process. In development Next.js reloads modules on every change,
 * so the instance is kept on globalThis to avoid opening a new connection pool each time.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db

/**
 * `next build` may run where the database is not reachable (e.g. inside Docker).
 * During the build, failed queries return a fallback instead of breaking the build;
 * the pages are then filled in at runtime (ISR revalidates them within a minute).
 */
export const isBuildPhase = () => process.env.NEXT_PHASE === 'phase-production-build'

export async function buildSafe<T>(query: () => Promise<T>, fallback: T): Promise<T> {
  if (!isBuildPhase()) return query()
  try {
    return await query()
  } catch {
    return fallback
  }
}
