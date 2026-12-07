import { envConfig } from '../../config/env.config'
import type { ApiErrorBody } from './types'

export class ApiError extends Error {
  readonly status: number
  readonly code: string | null
  readonly details?: Record<string, unknown>

  constructor(
    status: number,
    code: string | null,
    message: string,
    details?: Record<string, unknown>,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

async function parseErrorBody(response: Response): Promise<{
  code: string | null
  message: string
  details?: Record<string, unknown>
}> {
  try {
    const body = (await response.json()) as ApiErrorBody & {
      detail?: string | { msg?: string; type?: string }[]
    }

    if (typeof body.code === 'string' && typeof body.message === 'string') {
      return {
        code: body.code,
        message: body.message,
        details: body.details,
      }
    }

    // Legacy FastAPI shape (fallback)
    if (typeof body.detail === 'string') {
      return { code: null, message: body.detail }
    }
    if (Array.isArray(body.detail) && body.detail[0]?.msg) {
      return { code: null, message: body.detail[0].msg }
    }
  } catch {
    // ignore JSON parse errors
  }

  return {
    code: null,
    message: response.statusText || 'Request failed',
  }
}

function demoSession(): string {
  const key = 'dialogue.demoSession'
  const existing = sessionStorage.getItem(key)
  if (existing && /^[0-9a-f]{64}$/.test(existing)) return existing

  const bytes = crypto.getRandomValues(new Uint8Array(32))
  const token = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
  sessionStorage.setItem(key, token)
  return token
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const base = envConfig.apiBaseUrl.replace(/\/$/, '')
  const url = `${base}${path.startsWith('/') ? path : `/${path}`}`

  const headers = new Headers(init?.headers)
  if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  if (import.meta.env.VITE_DEMO_MODE === 'true') headers.set('X-Demo-Session', demoSession())

  const response = await fetch(url, {
    ...init,
    headers,
  })

  if (!response.ok) {
    const { code, message, details } = await parseErrorBody(response)
    throw new ApiError(response.status, code, message, details)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}
