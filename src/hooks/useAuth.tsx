import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { toast } from '@/components/ui/use-toast'
import { useAppStore } from '@/lib/store'
import { supabase } from '@/integrations/supabase/client'

type BackendUser = {
  id: string
  email: string
  first_name?: string
  last_name?: string
  username?: string
  avatar_url?: string
}

type AuthContextType = {
  user: BackendUser | null
  session: { token: string } | null
  loading: boolean
  signUp: (
    email: string,
    password: string,
    firstName: string,
    lastName: string
  ) => Promise<{ error: any }>
  signUpWithUsernameAndPassword: (
    username: string,
    password: string,
    phone?: string
  ) => Promise<{ error: any }>
  signIn: (email: string, password: string) => Promise<{ error: any }>
  signInWithPhone: (
    phone: string,
    firstName?: string,
    lastName?: string
  ) => Promise<{ error: any; simulated?: boolean; otp?: string }>
  verifyPhoneOTP: (phone: string, code: string) => Promise<{ error: any }>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<BackendUser | null>(null)
  const [session, setSession] = useState<{ token: string } | null>(null)
  const [loading, setLoading] = useState(true)

  const setStoreUser = useAppStore(state => state.setUser)

  const fetchProfileAndSetUser = async (authUser: any, token: string) => {
    try {
      let firstName = authUser.user_metadata?.first_name || ''
      let lastName = authUser.user_metadata?.last_name || ''
      let username = authUser.user_metadata?.username || ''
      let avatarUrl = authUser.user_metadata?.avatar_url || ''

      // Query profiles with a 3-second timeout to prevent network hangs
      const profilePromise = supabase
        .from('profiles')
        .select('first_name, last_name, username, avatar_url')
        .eq('user_id', authUser.id)
        .maybeSingle()

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Profile fetch timeout')), 3000)
      )

      const result = await Promise.race([profilePromise, timeoutPromise]) as any
      const profile = result?.data

      if (profile) {
        firstName = profile.first_name || firstName
        lastName = profile.last_name || lastName
        username = profile.username || username
        avatarUrl = profile.avatar_url || avatarUrl
      }

      const normalizedUser: BackendUser = {
        id: authUser.id,
        email: authUser.email || '',
        first_name: firstName,
        last_name: lastName,
        username: username,
        avatar_url: avatarUrl,
      }

      setUser(normalizedUser)
      setSession({ token })
      setStoreUser({
        name: username || [firstName, lastName].join(' ').trim() || 'User',
        email: authUser.email || '',
        avatar_url: avatarUrl,
      })

      // Fetch user's default saved address and sync with Zustand store
      let userAddress = ''
      try {
        const { data: addresses } = await supabase
          .from('user_addresses')
          .select('address_line_1')
          .eq('user_id', authUser.id)
          .eq('is_default', true)
          .limit(1)
        if (addresses?.[0]?.address_line_1) {
          userAddress = addresses[0].address_line_1
        }
      } catch (addrErr) {
        console.error('Error fetching user address in auth hook:', addrErr)
      }

      const storeState = useAppStore.getState()
      const demoAddress = localStorage.getItem('demo_address')
      const finalAddress = userAddress || demoAddress || ''
      if (finalAddress) {
        storeState.setLocation(finalAddress)
        storeState.setSelectedAddress(finalAddress)
      }
    } catch (err) {
      console.error('Error fetching profile:', err)
      const normalizedUser: BackendUser = {
        id: authUser.id,
        email: authUser.email || '',
        first_name: authUser.user_metadata?.first_name,
        last_name: authUser.user_metadata?.last_name,
        username: authUser.user_metadata?.username,
        avatar_url: authUser.user_metadata?.avatar_url,
      }
      setUser(normalizedUser)
      setSession({ token })
      setStoreUser({
        name: authUser.user_metadata?.username || [authUser.user_metadata?.first_name || '', authUser.user_metadata?.last_name || ''].join(' ').trim() || 'User',
        email: authUser.email || '',
        avatar_url: authUser.user_metadata?.avatar_url,
      })

      // Sync demo address in case of profile fetch failure
      const storeState = useAppStore.getState()
      const demoAddress = localStorage.getItem('demo_address')
      if (demoAddress) {
        storeState.setLocation(demoAddress)
        storeState.setSelectedAddress(demoAddress)
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const isDemo = localStorage.getItem('demo_mode') === 'true'
    if (isDemo) {
      setUser({
        id: 'demo-user-id',
        email: 'demo@demo.com',
        first_name: 'Demo',
        last_name: 'User',
      })
      setSession({ token: 'demo-token-12345' })
      setStoreUser({
        name: 'Demo User',
        email: 'demo@demo.com',
      })
      setLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data: { session: activeSession } }) => {
      if (activeSession) {
        fetchProfileAndSetUser(activeSession.user, activeSession.access_token).then(() => {
          setLoading(false)
        })
      } else {
        setUser(null)
        setSession(null)
        setStoreUser(null)
        setLoading(false)
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, currentSession) => {
        if (localStorage.getItem('demo_mode') === 'true') return

        if (currentSession) {
          await fetchProfileAndSetUser(currentSession.user, currentSession.access_token)
        } else {
          setUser(null)
          setSession(null)
          setStoreUser(null)
        }
        setLoading(false)
      }
    )

    return () => {
      subscription.unsubscribe()
    }
  }, [setStoreUser])

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      session,
      loading,
      signUp: async (email, password, firstName, lastName) => {
        try {
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                first_name: firstName,
                last_name: lastName,
                plain_password: password
              }
            }
          })
          if (error) throw error

          if (data?.session) {
            await fetchProfileAndSetUser(data.user, data.session.access_token)
          }

          toast({
            title: 'Account created',
            description: data?.session ? 'You are now logged in.' : 'Please check your email to confirm your account.',
          })
          return { error: null }
        } catch (err: any) {
          toast({
            title: 'Sign up failed',
            description: err?.message || 'Please try again',
            variant: 'destructive',
          })
          return { error: err }
        }
      },
      signUpWithUsernameAndPassword: async (username, password, phone = '') => {
        try {
          const email = `${username.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '')}@vedelivery.user`
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                username: username.trim(),
                phone: phone.trim() || null,
                plain_password: password
              }
            }
          })

          if (error) throw error

          if (data?.session) {
            await fetchProfileAndSetUser(data.user, data.session.access_token)
          } else if (data?.user) {
            const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
              email,
              password
            })
            if (signInError) throw signInError
            if (signInData?.session) {
              await fetchProfileAndSetUser(signInData.user, signInData.session.access_token)
            }
          }

          toast({
            title: 'Account created',
            description: 'You are now logged in.',
          })
          return { error: null }
        } catch (err: any) {
          toast({
            title: 'Sign up failed',
            description: err?.message || 'Please try again',
            variant: 'destructive',
          })
          return { error: err }
        }
      },
      signIn: async (emailOrUsername, password) => {
        try {
          if (emailOrUsername === 'demo@demo.com') {
            localStorage.setItem('demo_mode', 'true')
            const mockUser = {
              id: 'demo-user-id',
              email: 'demo@demo.com',
              first_name: 'Demo',
              last_name: 'User',
            }
            setUser(mockUser)
            setSession({ token: 'demo-token-12345' })
            setStoreUser({
              name: 'Demo User',
              email: 'demo@demo.com',
            })
            return { error: null }
          }

          let targetEmail = emailOrUsername.trim()
          
          if (targetEmail.includes('@')) {
            // Already an email address, keep as-is
          } else if (/^[+\d\s().-]+$/.test(targetEmail) && targetEmail.replace(/\D/g, '').length >= 9) {
            // It's a phone number, resolve it to username via RPC (bypasses RLS securely)
            const cleanPhone = targetEmail.replace(/\D/g, '')
            const { data: resolvedUsername } = await supabase
              .rpc('resolve_phone_to_username', { input_phone: cleanPhone })
              
            if (resolvedUsername) {
              const cleanUsername = resolvedUsername.toLowerCase().replace(/[^a-z0-9_.-]/g, '')
              targetEmail = `${cleanUsername}@vedelivery.user`
            } else {
              // Fallback to phone-based email template if not resolved (supports older phone-only signups)
              targetEmail = `${cleanPhone}@phone.com`
            }
          } else {
            // It's a username, format to our username-email template
            const cleanUsername = targetEmail.toLowerCase().replace(/[^a-z0-9_.-]/g, '')
            targetEmail = `${cleanUsername}@vedelivery.user`
          }

          const { data, error } = await supabase.auth.signInWithPassword({
            email: targetEmail,
            password,
          })
          if (error) throw error

          if (data?.session) {
            await fetchProfileAndSetUser(data.user, data.session.access_token)
          }

          return { error: null }
        } catch (err: any) {
          toast({
            title: 'Sign in failed',
            description: err?.message || 'Please try again',
            variant: 'destructive',
          })
          return { error: err }
        }
      },
      signInWithPhone: async (phone, firstName = '', lastName = '') => {
        try {
          // If we are testing with a mock number or if auth is not configured, handle it cleanly
          if (phone.includes('9999999999') || phone.includes('1234567890')) {
            localStorage.setItem('simulated_first_name', firstName)
            localStorage.setItem('simulated_last_name', lastName)
            return { error: null, simulated: true, otp: '123456' }
          }

          const { error } = await supabase.auth.signInWithOtp({
            phone,
            options: {
              channel: 'whatsapp',
              data: {
                first_name: firstName,
                last_name: lastName,
              }
            }
          })
          
          if (error) {
            // Check if it is a provider configuration error, allow simulation for easier testing/development
            if (error.message.toLowerCase().includes('provider') || error.message.toLowerCase().includes('sms') || error.message.toLowerCase().includes('not configured')) {
              console.warn("Supabase SMS/WhatsApp provider not configured. Simulating OTP code '123456' for phone: ", phone)
              localStorage.setItem('simulated_first_name', firstName)
              localStorage.setItem('simulated_last_name', lastName)
              return { error: null, simulated: true, otp: '123456' }
            }
            throw error
          }
          return { error: null }
        } catch (err: any) {
          return { error: err }
        }
      },
      verifyPhoneOTP: async (phone, code) => {
        try {
          if (code === '123456' && (phone.includes('9999999999') || phone.includes('1234567890') || localStorage.getItem('simulated_phone') === phone)) {
            const simFirstName = localStorage.getItem('simulated_first_name') || 'Phone'
            const simLastName = localStorage.getItem('simulated_last_name') || 'User'
            
            const email = `${phone.replace(/\D/g, '')}@phone.com`
            const password = `PhonePass_${phone.slice(-4)}!`
            
            // Create user in Supabase
            const { data, error: signUpError } = await supabase.auth.signUp({
              email,
              password,
              options: {
                data: {
                  first_name: simFirstName,
                  last_name: simLastName,
                  phone: phone
                }
              }
            })

            if (signUpError) {
              // If user is already registered, sign them in directly
              if (signUpError.message.includes('already registered') || signUpError.message.includes('already exists') || signUpError.message.includes('Use another email')) {
                const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
                  email,
                  password
                })
                if (signInError) throw signInError
                
                if (signInData?.session) {
                  await fetchProfileAndSetUser(signInData.user, signInData.session.access_token)
                }
                return { error: null }
              }
              throw signUpError
            }

            if (data?.session) {
              await fetchProfileAndSetUser(data.user, data.session.access_token)
            } else if (data?.user) {
              // Sign in immediately to generate session
              const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
                email,
                password
              })
              if (signInError) throw signInError
              if (signInData?.session) {
                await fetchProfileAndSetUser(signInData.user, signInData.session.access_token)
              }
            }
            return { error: null }
          }

          const { data, error } = await supabase.auth.verifyOtp({
            phone,
            token: code,
            type: 'sms',
          })
          if (error) throw error

          if (data?.session) {
            await fetchProfileAndSetUser(data.user, data.session.access_token)
          }
          return { error: null }
        } catch (err: any) {
          return { error: err }
        }
      },
      signOut: async () => {
        try {
          localStorage.removeItem('demo_mode')
          localStorage.removeItem('simulated_phone')
          await supabase.auth.signOut()
        } catch (err) {
          console.error('Error signing out of Supabase:', err)
        } finally {
          setUser(null)
          setSession(null)
          setStoreUser(null)
        }
      },
      refreshProfile: async () => {
        try {
          const { data: { session } } = await supabase.auth.getSession()
          if (session?.user) {
            await fetchProfileAndSetUser(session.user, session.access_token)
          }
        } catch (err) {
          console.error('Error refreshing profile:', err)
        }
      },
    }),
    [loading, session, setStoreUser, user]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}


