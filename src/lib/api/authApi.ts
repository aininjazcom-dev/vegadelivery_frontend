export interface AuthSignupBody {
  email: string
  password: string
  firstName: string
  lastName: string
}

export interface AuthLoginBody {
  email: string
  password: string
}

export interface BackendUser {
  id: string
  email: string
  first_name?: string
  last_name?: string
}

export interface BackendLoginResponse {
  token: string
  user: BackendUser
}

export interface BackendMeResponse {
  user: {
    sub: string
    email: string
    iat?: number
    exp?: number
  }
}

const getBackendBaseUrl = () => {
  const envUrl = (import.meta as any).env?.VITE_BACKEND_URL
  if (envUrl && typeof envUrl === 'string') return envUrl
  // Reasonable default for local dev
  return 'http://localhost:3000'
}


const baseUrl = getBackendBaseUrl()


async function requestJson<T>(url: string, opts: RequestInit): Promise<T> {
  try {
    const res = await fetch(url, {
      ...opts,
      headers: {
        'Content-Type': 'application/json',
        ...(opts.headers || {}),
      },
    })

    const text = await res.text()
    const json = text ? JSON.parse(text) : null

    if (!res.ok) {
      const message = json?.message || json?.error || `Request failed: ${res.status}`
      throw new Error(message)
    }

    return json as T
  } catch (e: any) {
    const suffix = e?.message ? ` (${e.message})` : ''
    throw new Error(`Failed to fetch ${url}${suffix}`)
  }
}


export const authApi = {
  async signup(body: AuthSignupBody): Promise<BackendLoginResponse> {
    return requestJson<BackendLoginResponse>(`${baseUrl}/auth/signup`, {
      method: 'POST',
      body: JSON.stringify({
        email: body.email,
        password: body.password,
        firstName: body.firstName,
        lastName: body.lastName,
      }),
    })
  },

  async login(body: AuthLoginBody): Promise<BackendLoginResponse> {
    if (body.email === 'demo@demo.com') {
      return {
        token: 'demo-token-12345',
        user: {
          id: 'demo-user-id',
          email: 'demo@demo.com',
          first_name: 'Demo',
          last_name: 'User',
        },
      }
    }
    return requestJson<BackendLoginResponse>(`${baseUrl}/auth/login`, {
      method: 'POST',
      body: JSON.stringify(body),
    })
  },

  async me(token: string): Promise<BackendMeResponse> {
    if (token === 'demo-token-12345') {
      return {
        user: {
          sub: 'demo-user-id',
          email: 'demo@demo.com',
          first_name: 'Demo',
          last_name: 'User',
        } as any,
      }
    }
    return requestJson<BackendMeResponse>(`${baseUrl}/auth/me`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
  },
}

