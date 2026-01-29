// HITRO Rate Limiter for Edge Functions

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

interface RateLimitConfig {
  maxRequests: number
  windowSeconds: number
}

const RATE_LIMITS: Record<string, RateLimitConfig> = {
  'data_export': { maxRequests: 1, windowSeconds: 3600 }, // 1 per hour
  'account_deletion': { maxRequests: 1, windowSeconds: 86400 }, // 1 per day
  'api_general': { maxRequests: 100, windowSeconds: 60 }, // 100 per minute
  'auth_login': { maxRequests: 5, windowSeconds: 300 }, // 5 per 5 minutes
  'password_reset': { maxRequests: 3, windowSeconds: 3600 }, // 3 per hour
}

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetAt: Date
  limit: number
}

/**
 * Check if user has exceeded rate limit for a specific action
 */
export async function checkRateLimit(
  userId: string,
  action: string,
  customConfig?: RateLimitConfig
): Promise<RateLimitResult> {
  const config = customConfig || RATE_LIMITS[action] || RATE_LIMITS['api_general']
  
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  )
  
  // Calculate window start time
  const windowStart = new Date(Date.now() - config.windowSeconds * 1000)
  
  // Count requests in current window using audit_log
  const { count, error } = await supabase
    .from('audit_log')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('action', action)
    .gte('created_at', windowStart.toISOString())
  
  if (error) {
    console.error('Rate limit check failed:', error)
    // Fail open (allow request) if rate limit check fails
    return {
      allowed: true,
      remaining: config.maxRequests,
      resetAt: new Date(Date.now() + config.windowSeconds * 1000),
      limit: config.maxRequests
    }
  }
  
  const currentCount = count ?? 0
  const allowed = currentCount < config.maxRequests
  const remaining = Math.max(0, config.maxRequests - currentCount)
  const resetAt = new Date(Date.now() + config.windowSeconds * 1000)
  
  console.log(`Rate limit check for ${userId} (${action}): ${currentCount}/${config.maxRequests}`)
  
  return {
    allowed,
    remaining,
    resetAt,
    limit: config.maxRequests
  }
}

/**
 * Generate HTTP response for rate limit exceeded
 */
export function rateLimitResponse(result: RateLimitResult): Response {
  const retryAfterSeconds = Math.ceil((result.resetAt.getTime() - Date.now()) / 1000)
  
  return new Response(
    JSON.stringify({
      error: 'Rate limit exceeded',
      message: `Too many requests. You can try again in ${retryAfterSeconds} seconds.`,
      details: {
        limit: result.limit,
        remaining: result.remaining,
        resetAt: result.resetAt.toISOString(),
        retryAfter: retryAfterSeconds
      }
    }),
    {
      status: 429,
      headers: {
        'Content-Type': 'application/json',
        'Retry-After': retryAfterSeconds.toString(),
        'X-RateLimit-Limit': result.limit.toString(),
        'X-RateLimit-Remaining': result.remaining.toString(),
        'X-RateLimit-Reset': result.resetAt.toISOString()
      }
    }
  )
}

/**
 * Check IP-based rate limit (for unauthenticated requests)
 */
export async function checkIPRateLimit(
  ipAddress: string,
  action: string,
  customConfig?: RateLimitConfig
): Promise<RateLimitResult> {
  const config = customConfig || RATE_LIMITS[action] || RATE_LIMITS['api_general']
  
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  )
  
  const windowStart = new Date(Date.now() - config.windowSeconds * 1000)
  
  // Count requests from this IP in current window
  const { count, error } = await supabase
    .from('audit_log')
    .select('*', { count: 'exact', head: true })
    .eq('ip_address', ipAddress)
    .eq('action', action)
    .gte('created_at', windowStart.toISOString())
  
  if (error) {
    console.error('IP rate limit check failed:', error)
    return {
      allowed: true,
      remaining: config.maxRequests,
      resetAt: new Date(Date.now() + config.windowSeconds * 1000),
      limit: config.maxRequests
    }
  }
  
  const currentCount = count ?? 0
  const allowed = currentCount < config.maxRequests
  const remaining = Math.max(0, config.maxRequests - currentCount)
  const resetAt = new Date(Date.now() + config.windowSeconds * 1000)
  
  console.log(`IP rate limit check for ${ipAddress} (${action}): ${currentCount}/${config.maxRequests}`)
  
  return {
    allowed,
    remaining,
    resetAt,
    limit: config.maxRequests
  }
}

/**
 * Record rate limit event in audit log
 */
export async function recordRateLimitAttempt(
  userId: string | null,
  action: string,
  ipAddress?: string
): Promise<void> {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  )
  
  await supabase
    .from('audit_log')
    .insert({
      user_id: userId,
      action: action,
      resource_type: 'rate_limit',
      ip_address: ipAddress,
      severity: 'info',
      details: {
        timestamp: new Date().toISOString()
      }
    })
}

/**
 * Middleware function for Edge Functions
 * 
 * Usage:
 * ```typescript
 * import { withRateLimit } from '../_shared/rate-limiter.ts'
 * 
 * serve(withRateLimit('data_export', async (req, userId) => {
 *   // Your function logic here
 * }))
 * ```
 */
export function withRateLimit(
  action: string,
  handler: (req: Request, userId: string) => Promise<Response>,
  customConfig?: RateLimitConfig
) {
  return async (req: Request): Promise<Response> => {
    try {
      // Extract user ID from auth header
      const authHeader = req.headers.get('Authorization')
      if (!authHeader) {
        return new Response(
          JSON.stringify({ error: 'Missing authorization' }),
          { status: 401, headers: { 'Content-Type': 'application/json' } }
        )
      }
      
      const token = authHeader.replace('Bearer ', '')
      
      // Verify user (simplified - in production use proper auth)
      const userId = token // In production: decode JWT to get user ID
      
      // Check rate limit
      const rateLimit = await checkRateLimit(userId, action, customConfig)
      
      if (!rateLimit.allowed) {
        console.warn(`Rate limit exceeded for user ${userId} on action ${action}`)
        return rateLimitResponse(rateLimit)
      }
      
      // Record attempt
      await recordRateLimitAttempt(userId, action, req.headers.get('x-forwarded-for') || undefined)
      
      // Call handler
      return await handler(req, userId)
      
    } catch (error) {
      console.error('Rate limit middleware error:', error)
      return new Response(
        JSON.stringify({ error: 'Internal server error' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      )
    }
  }
}
