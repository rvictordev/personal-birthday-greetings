import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'
import { APIError, type PayloadRequest } from 'payload'

type RateLimitKind = 'birthday-wishes' | 'media-uploads'

const limits: Record<RateLimitKind, { count: number; prefix: string }> = {
  'birthday-wishes': { count: 3, prefix: 'birthday-wishes' },
  'media-uploads': { count: 15, prefix: 'birthday-photo-uploads' },
}

let redis: Redis | undefined
const limiters = new Map<RateLimitKind, Ratelimit>()

function getRateLimiter(kind: RateLimitKind) {
  const existing = limiters.get(kind)
  if (existing) return existing

  const redisUrl = process.env.UPSTASH_REDIS_REST_URL
    ?? process.env.UPSTASH_REDIS_PERSONAL_BIRTHDAY_GREETINGS_KV_REST_API_URL
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN
    ?? process.env.UPSTASH_REDIS_PERSONAL_BIRTHDAY_GREETINGS_KV_REST_API_TOKEN
  if (!redisUrl || !redisToken) {
    if (process.env.NODE_ENV !== 'production') return null
    throw new APIError('Submission protection is temporarily unavailable. Please try again later.', 503)
  }

  redis ??= new Redis({ url: redisUrl, token: redisToken })
  const limiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(limits[kind].count, '1 h'),
    prefix: `ratelimit:${limits[kind].prefix}`,
  })
  limiters.set(kind, limiter)
  return limiter
}

function getClientIP(req: PayloadRequest) {
  const forwardedIP = req.headers.get('x-vercel-forwarded-for') ?? req.headers.get('x-forwarded-for')
  const ip = forwardedIP?.split(',')[0]?.trim()
  if (ip) return ip

  if (process.env.NODE_ENV !== 'production') return 'local-development'
  throw new APIError('Could not verify this request. Please try again.', 400)
}

export async function enforcePublicRateLimit(req: PayloadRequest, kind: RateLimitKind) {
  const limiter = getRateLimiter(kind)
  if (!limiter) return

  const result = await limiter.limit(getClientIP(req))
  if (!result.success) {
    throw new APIError('Too many requests. Please try again later.', 429)
  }
}

export function rejectHoneypot(req: PayloadRequest) {
  const website = req.data?.website
  if (typeof website === 'string' && website.trim()) {
    throw new APIError('Invalid submission.', 400)
  }
}
