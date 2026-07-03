import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Users } from 'lucide-react'
import { supabase } from '@/integrations/supabase/client'
import { useToast } from '@/hooks/use-toast'

interface Profile {
  id: string
  user_id: string
  first_name: string | null
  last_name: string | null
  phone: string | null
  avatar_url: string | null
  created_at: string
}

export function AdminUsersList() {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    fetchProfiles()
  }, [])

  const fetchProfiles = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        toast({
          title: "Error",
          description: "Failed to fetch users",
          variant: "destructive"
        })
      } else {
        setProfiles(data || [])
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading users...</div>
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Users Management</h1>
        <Badge variant="secondary">{profiles.length} Users</Badge>
      </div>

      <div className="grid gap-4">
        {profiles.map((profile) => (
          <Card key={profile.id}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <Avatar className="w-12 h-12">
                  <AvatarImage src={profile.avatar_url || undefined} />
                  <AvatarFallback>
                    {(profile.first_name?.[0] || '') + (profile.last_name?.[0] || '')}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1">
                  <h3 className="text-lg font-semibold">
                    {profile.first_name || ''} {profile.last_name || ''}
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    User ID: {profile.user_id}
                  </p>
                  {profile.phone && (
                    <p className="text-muted-foreground text-sm">
                      Phone: {profile.phone}
                    </p>
                  )}
                  <p className="text-muted-foreground text-xs">
                    Joined: {new Date(profile.created_at).toLocaleDateString()}
                  </p>
                </div>
                
                <Badge variant="outline">Active</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
        
        {!profiles.length && (
          <Card>
            <CardContent className="p-8 text-center">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Users Found</h3>
              <p className="text-muted-foreground">No registered users yet.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}