'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { notification } from '@/lib/notifications/notification'
import type { PostWithAuthor, Profile } from '@/lib/types/database'
import content from './widgets/content.json'
import './styles.css'

export default function DashboardPage() {
  const [posts, setPosts] = useState<PostWithAuthor[]>([])
  const [filteredPosts, setFilteredPosts] = useState<PostWithAuthor[]>([])
  const [user, setUser] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest')
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    loadUser()
    loadPosts()
    
    // Show welcome notification
    const hasShownWelcome = sessionStorage.getItem('welcomeShown')
    if (!hasShownWelcome) {
      setTimeout(() => {
        notification.success('Welcome!', 'Successfully logged in')
        sessionStorage.setItem('welcomeShown', 'true')
      }, 500)
    }
  }, [])

  useEffect(() => {
    filterAndSortPosts()
  }, [posts, filter, sort])

  const loadUser = async () => {
    const { data: { user: authUser } } = await supabase.auth.getUser()
    if (!authUser) {
      router.push('/login')
      return
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .single()

    if (profile) {
      setUser(profile)
    }
  }

  const loadPosts = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          profiles (*)
        `)
        .order('created_at', { ascending: false })

      if (error) throw error

      setPosts(data as PostWithAuthor[])
    } catch (error) {
      notification.error('Error', 'Failed to load posts')
    } finally {
      setLoading(false)
    }
  }

  const filterAndSortPosts = () => {
    let filtered = [...posts]

    if (filter !== 'all') {
      filtered = filtered.filter(post => post.category === filter)
    }

    filtered.sort((a, b) => {
      const dateA = new Date(a.created_at).getTime()
      const dateB = new Date(b.created_at).getTime()
      return sort === 'newest' ? dateB - dateA : dateA - dateB
    })

    setFilteredPosts(filtered)
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    sessionStorage.removeItem('welcomeShown')
    notification.success('Signed Out', 'You have been logged out successfully')
    setTimeout(() => {
      router.push('/login')
      router.refresh()
    }, 500)
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'bug': return 'destructive'
      case 'feature': return 'default'
      case 'improvement': return 'secondary'
      default: return 'default'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'outline'
      case 'in_progress': return 'default'
      case 'closed': return 'secondary'
      default: return 'outline'
    }
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-content">
          <div className="header-left">
            <h1>{content.title}</h1>
            <p>{content.subtitle}</p>
          </div>
          <div className="header-right">
            {user && (
              <div className="user-info">
                <Avatar>
                  <AvatarFallback>
                    {user.full_name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="user-name">{user.full_name}</span>
              </div>
            )}
            <Button onClick={() => router.push('/create-post')}>
              {content.createButton}
            </Button>
            <Button variant="outline" onClick={handleSignOut}>
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="filters-section">
          <div className="filters-row">
            <div className="filter-group">
              <Button
                variant={filter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('all')}
              >
                {content.filterAll}
              </Button>
              <Button
                variant={filter === 'bug' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('bug')}
              >
                {content.filterBug}
              </Button>
              <Button
                variant={filter === 'feature' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('feature')}
              >
                {content.filterFeature}
              </Button>
              <Button
                variant={filter === 'improvement' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('improvement')}
              >
                {content.filterImprovement}
              </Button>
            </div>
            <div className="filter-group">
              <Button
                variant={sort === 'newest' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSort('newest')}
              >
                {content.sortNewest}
              </Button>
              <Button
                variant={sort === 'oldest' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSort('oldest')}
              >
                {content.sortOldest}
              </Button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="empty-state">
            <p>Loading posts...</p>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="empty-state">
            <h3>{content.emptyState.title}</h3>
            <p>{content.emptyState.description}</p>
          </div>
        ) : (
          <div className="posts-grid">
            {filteredPosts.map((post) => (
              <div
                key={post.id}
                className="post-card"
                onClick={() => router.push(`/post/${post.id}`)}
              >
                <div className="post-header">
                  <div className="post-badges">
                    <Badge variant={getCategoryColor(post.category)}>
                      {content.categories[post.category as keyof typeof content.categories]}
                    </Badge>
                    <Badge variant={getStatusColor(post.status)}>
                      {content.statuses[post.status as keyof typeof content.statuses]}
                    </Badge>
                  </div>
                </div>
                <h3 className="post-title">{post.title}</h3>
                <p className="post-description">{post.description}</p>
                {post.attachment_url && (
                  <div className="mb-3">
                    {post.attachment_url.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                      <img
                        src={post.attachment_url}
                        alt="Attachment"
                        className="w-full h-32 object-cover rounded-lg"
                      />
                    ) : (
                      <Badge variant="outline">PDF Attached</Badge>
                    )}
                  </div>
                )}
                <div className="post-footer">
                  <div className="post-author">
                    <Avatar className="w-6 h-6">
                      <AvatarFallback className="text-xs">
                        {post.profiles.full_name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="author-name">{post.profiles.full_name}</span>
                  </div>
                  <span className="post-date">{formatDate(post.created_at)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
