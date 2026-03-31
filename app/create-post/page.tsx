'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { notification } from '@/lib/notifications/notification'
import content from './widgets/content.json'
import './styles.css'

export default function CreatePostPage() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('open')
  const [file, setFile] = useState<File | null>(null)
  const [filePreview, setFilePreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (!selectedFile) return

    const maxSize = 5 * 1024 * 1024
    if (selectedFile.size > maxSize) {
      notification.error('File Too Large', content.errorMessages.fileTooLarge)
      return
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf']
    if (!allowedTypes.includes(selectedFile.type)) {
      notification.error('Invalid File Type', content.errorMessages.invalidFileType)
      return
    }

    setFile(selectedFile)

    if (selectedFile.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setFilePreview(reader.result as string)
      }
      reader.readAsDataURL(selectedFile)
    } else {
      setFilePreview(null)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!title) {
      notification.error('Error', content.errorMessages.titleRequired)
      return
    }
    if (!description) {
      notification.error('Error', content.errorMessages.descriptionRequired)
      return
    }
    if (!category) {
      notification.error('Error', content.errorMessages.categoryRequired)
      return
    }

    setLoading(true)
    const loadingToast = notification.loading('Creating post...')

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }

      let attachmentUrl = null

      if (file) {
        const fileExt = file.name.split('.').pop()
        const fileName = `${user.id}/${Date.now()}.${fileExt}`
        
        const { error: uploadError } = await supabase.storage
          .from('attachments')
          .upload(fileName, file)

        if (uploadError) {
          notification.dismiss(loadingToast)
          notification.error('Upload Failed', content.errorMessages.uploadFailed)
          return
        }

        const { data: { publicUrl } } = supabase.storage
          .from('attachments')
          .getPublicUrl(fileName)

        attachmentUrl = publicUrl
      }

      const { error: insertError } = await supabase
        .from('posts')
        .insert({
          title,
          description,
          category,
          status,
          attachment_url: attachmentUrl,
          author_id: user.id,
        })

      if (insertError) {
        notification.dismiss(loadingToast)
        notification.error('Create Failed', content.errorMessages.createFailed)
        return
      }

      notification.dismiss(loadingToast)
      notification.success('Post Created!', 'Your feedback has been published successfully')
      router.push('/dashboard')
      router.refresh()
    } catch (error) {
      notification.dismiss(loadingToast)
      notification.error('Error', 'An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="create-post-container">
      <div className="create-post-content">
        <div className="page-header">
          <h1 className="page-title">{content.title}</h1>
          <p className="page-subtitle">{content.subtitle}</p>
        </div>

        <div className="form-card">
          <form onSubmit={handleSubmit}>
            <div className="form-section">
              <Label htmlFor="title" className="form-label">
                {content.titleLabel}
              </Label>
              <Input
                id="title"
                type="text"
                placeholder={content.titlePlaceholder}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className="form-section">
              <Label htmlFor="description" className="form-label">
                {content.descriptionLabel}
              </Label>
              <Textarea
                id="description"
                placeholder={content.descriptionPlaceholder}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={loading}
                rows={6}
                required
              />
            </div>

            <div className="form-section">
              <Label htmlFor="category" className="form-label">
                {content.categoryLabel}
              </Label>
              <Select value={category} onValueChange={setCategory} disabled={loading}>
                <SelectTrigger>
                  <SelectValue placeholder={content.categoryPlaceholder} />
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
                  <SelectValue placeholder={content.statusPlaceholder} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="open">{content.statuses.open}</SelectItem>
                  <SelectItem value="in_progress">{content.statuses.in_progress}</SelectItem>
                  <SelectItem value="closed">{content.statuses.closed}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="form-section">
              <Label htmlFor="attachment" className="form-label">
                {content.attachmentLabel}
              </Label>
              <div className="file-input-wrapper">
                <Input
                  id="attachment"
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileChange}
                  disabled={loading}
                  className="file-input"
                />
              </div>
              <p className="form-help">{content.attachmentHelp}</p>
              
              {file && (
                <div className="file-preview">
                  <div className="file-info">
                    <span className="file-name">{file.name}</span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setFile(null)
                      setFilePreview(null)
                    }}
                  >
                    Remove
                  </Button>
                </div>
              )}

              {filePreview && (
                <img src={filePreview} alt="Preview" className="image-preview" />
              )}
            </div>

            <div className="form-actions">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/dashboard')}
                disabled={loading}
              >
                {content.cancelButton}
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Creating...' : content.submitButton}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
