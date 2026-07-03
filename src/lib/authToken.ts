const TOKEN_KEY = 'authToken'

export const authToken = {
  get(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY)
    } catch {
      return null
    }
  },

  set(token: string) {
    localStorage.setItem(TOKEN_KEY, token)
  },

  clear() {
    localStorage.removeItem(TOKEN_KEY)
  },
}

