'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { notification } from '@/lib/notifications/notification'
import type { PostWithAuthor } from '@/lib/types/database'
import content from './widgets/content.json'
import './styles.css'

export default function PostDetailPage() {
  const [post, setPost] = useState<PostWithAuthor | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isOwner, setIsOwner] = useState(false)
  const [loading, setLoading] = useState(true)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  
  const router = useRouter()
  const params = useParams()
  const supabase = createClient()

  useEffect(() => {
    loadPost()
  }, [params.id])

  const loadPost = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          profiles (*)
        `)
        .eq('id', params.id)
        .single()

      if (error || !data) {
        notification.error('Not Found', content.errorMessages.notFound)
        router.push('/dashboard')
        return
      }

      setPost(data as PostWithAuthor)
      setTitle(data.title)
      setDescription(data.description)
      setCategory(data.category)
      setStatus(data.status)

      const { data: { user } } = await supabase.auth.getUser()
      if (user && user.id === data.author_id) {
        setIsOwner(true)
      }
    } catch (error) {
      notification.error('Error', 'Failed to load post')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdate = async () => {
    if (!post || !isOwner) return

    setLoading(true)
    try {
      const { error } = await supabase
        .from('posts')
        .update({
          title,
          description,
          category,
          status,
        })
        .eq('id', post.id)

      if (error) {
        notification.error('Update Failed', content.errorMessages.updateFailed)
        return
      }

      notification.success('Post Updated!', 'Your post has been updated successfully')
      setIsEditing(false)
      loadPost()
    } catch (error) {
      notification.error('Error', 'An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!post || !isOwner) return

    setLoading(true)
    try {
      if (post.attachment_url) {
        const fileName = post.attachment_url.split('/').pop()
        if (fileName) {
          await supabase.storage
            .from('attachments')
            .remove([`${post.author_id}/${fileName}`])
        }
      }

      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', post.id)

      if (error) {
        notification.error('Delete Failed', content.errorMessages.deleteFailed)
        return
      }

      notification.success('Post Deleted!', 'Your post has been deleted successfully')
      router.push('/dashboard')
      router.refresh()
    } catch (error) {
      notification.error('Error', 'An error occurred. Please try again.')
    } finally {
      setLoading(false)
      setDeleteDialogOpen(false)
    }
  }

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'bug': return 'destructive'
      case 'feature': return 'default'
      case 'improvement': return 'secondary'
      default: return 'default'
    }
  }

  const getStatusColor = (stat: string) => {
    switch (stat) {
      case 'open': return 'outline'
      case 'in_progress': return 'default'
      case 'closed': return 'secondary'
      default: return 'outline'
    }
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading || !post) {
    return (
      <div className="post-detail-container">
        <div className="post-detail-content">
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="post-detail-container">
      <div className="post-detail-content">
        <Button
          variant="ghost"
          className="back-button"
          onClick={() => router.push('/dashboard')}
        >
          ← {content.backButton}
        </Button>

        <div className="post-card">
          {!isEditing ? (
            <>
              <div className="post-header">
                <div className="post-badges">
                  <Badge variant={getCategoryColor(post.category)}>
                    {content.categories[post.category as keyof typeof content.categories]}
                  </Badge>
                  <Badge variant={getStatusColor(post.status)}>
                    {content.statuses[post.status as keyof typeof content.statuses]}
                  </Badge>
                </div>
                {isOwner && (
                  <div className="post-actions">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsEditing(true)}
                    >
                      {content.editButton}
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setDeleteDialogOpen(true)}
                    >
                      {content.deleteButton}
                    </Button>
                  </div>
                )}
              </div>

              <h1 className="post-title">{post.title}</h1>

              <div className="post-meta">
                <div className="post-author">
                  <Avatar>
                    <AvatarFallback>
                      {post.profiles.full_name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="author-info">
                    <span className="author-name">{post.profiles.full_name}</span>
                    <span className="post-date">{formatDate(post.created_at)}</span>
                  </div>
                </div>
              </div>

              <p className="post-description">{post.description}</p>

              {post.attachment_url && (
                <div className="post-attachment">
                  {post.attachment_url.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                    <img
                      src={post.attachment_url}
                      alt="Attachment"
                      className="attachment-image"
                    />
                  ) : (
                    <div className="attachment-pdf">
                      <Badge>PDF</Badge>
                      <a
                        href={post.attachment_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        View PDF
                      </a>
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="edit-form">
              <div className="form-section">
                <Label htmlFor="title" className="form-label">
                  {content.titleLabel}
                </Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={loading}
                />
              </div>

              <div className="form-section">
                <Label htmlFor="description" className="form-label">
                  {content.descriptionLabel}
                </Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={loading}
                  rows={8}
                />
              </div>

              <div className="form-section">
                <Label htmlFor="category" className="form-label">
                  {content.categoryLabel}
                </Label>
                <Select value={category} onValueChange={setCategory} disabled={loading}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bug">{content.categories.bug}</SelectItem>
                    <SelectItem value="feature">{content.categories.feature}</SelectItem>
                    <SelectItem value="improvement">{content.categories.improvement}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="form-section">
                <Label htmlFor="status" className="form-label">
                  {content.statusLabel}
                </Label>
                <Select value={status} onValueChange={setStatus} disabled={loading}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">{content.statuses.open}</SelectItem>
                    <SelectItem value="in_progress">{content.statuses.in_progress}</SelectItem>
                    <SelectItem value="closed">{content.statuses.closed}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="form-actions">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsEditing(false)
                    setTitle(post.title)
                    setDescription(post.description)
                    setCategory(post.category)
                    setStatus(post.status)
                  }}
                  disabled={loading}
                >
                  {content.cancelButton}
                </Button>
                <Button onClick={handleUpdate} disabled={loading}>
                  {loading ? 'Saving...' : content.saveButton}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{content.deleteConfirm.title}</DialogTitle>
            <DialogDescription>
              {content.deleteConfirm.description}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              {content.deleteConfirm.cancel}
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={loading}
            >
              {loading ? 'Deleting...' : content.deleteConfirm.confirm}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
