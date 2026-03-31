# API Documentation

This document describes the database operations and API patterns used in the Feedback Board application.

## Authentication

All authenticated requests require a valid Supabase session. The session is managed automatically by the Supabase client.

### Sign Up

```typescript
const { error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'password123',
  options: {
    data: {
      username: 'johndoe',
      full_name: 'John Doe',
    },
  },
})
```

### Sign In (Email/Password)

```typescript
const { error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password123',
})
```

### Sign In (Google OAuth)

```typescript
const { error } = await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: {
    redirectTo: `${window.location.origin}/auth/callback`,
  },
})
```

### Sign Out

```typescript
await supabase.auth.signOut()
```

### Get Current User

```typescript
const { data: { user } } = await supabase.auth.getUser()
```

## Profiles

### Get Profile

```typescript
const { data, error } = await supabase
  .from('profiles')
  .select('*')
  .eq('id', userId)
  .single()
```

### Update Profile

```typescript
const { error } = await supabase
  .from('profiles')
  .update({
    username: 'newusername',
    full_name: 'New Name',
    avatar_url: 'https://example.com/avatar.jpg',
  })
  .eq('id', userId)
```

## Posts

### Get All Posts

```typescript
const { data, error } = await supabase
  .from('posts')
  .select(`
    *,
    profiles (*)
  `)
  .order('created_at', { ascending: false })
```

### Get Single Post

```typescript
const { data, error } = await supabase
  .from('posts')
  .select(`
    *,
    profiles (*)
  `)
  .eq('id', postId)
  .single()
```

### Filter Posts by Category

```typescript
const { data, error } = await supabase
  .from('posts')
  .select(`
    *,
    profiles (*)
  `)
  .eq('category', 'bug')
  .order('created_at', { ascending: false })
```

### Filter Posts by Status

```typescript
const { data, error } = await supabase
  .from('posts')
  .select(`
    *,
    profiles (*)
  `)
  .eq('status', 'open')
  .order('created_at', { ascending: false })
```

### Create Post

```typescript
const { error } = await supabase
  .from('posts')
  .insert({
    title: 'Post Title',
    description: 'Post description',
    category: 'bug', // 'bug' | 'feature' | 'improvement'
    status: 'open', // 'open' | 'in_progress' | 'closed'
    attachment_url: 'https://example.com/file.jpg', // optional
    author_id: userId,
  })
```

### Update Post

```typescript
const { error } = await supabase
  .from('posts')
  .update({
    title: 'Updated Title',
    description: 'Updated description',
    category: 'feature',
    status: 'in_progress',
  })
  .eq('id', postId)
```

### Delete Post

```typescript
const { error } = await supabase
  .from('posts')
  .delete()
  .eq('id', postId)
```

## Storage (Attachments)

### Upload File

```typescript
const fileExt = file.name.split('.').pop()
const fileName = `${userId}/${Date.now()}.${fileExt}`

const { error } = await supabase.storage
  .from('attachments')
  .upload(fileName, file)
```

### Get Public URL

```typescript
const { data } = supabase.storage
  .from('attachments')
  .getPublicUrl(fileName)

const publicUrl = data.publicUrl
```

### Delete File

```typescript
const { error } = await supabase.storage
  .from('attachments')
  .remove([fileName])
```

## Real-time Subscriptions (Optional)

### Subscribe to New Posts

```typescript
const channel = supabase
  .channel('posts')
  .on(
    'postgres_changes',
    {
      event: 'INSERT',
      schema: 'public',
      table: 'posts',
    },
    (payload) => {
      console.log('New post:', payload.new)
    }
  )
  .subscribe()

// Cleanup
channel.unsubscribe()
```

### Subscribe to Post Updates

```typescript
const channel = supabase
  .channel('posts')
  .on(
    'postgres_changes',
    {
      event: 'UPDATE',
      schema: 'public',
      table: 'posts',
    },
    (payload) => {
      console.log('Post updated:', payload.new)
    }
  )
  .subscribe()
```

## Error Handling

All Supabase operations return an error object. Always check for errors:

```typescript
const { data, error } = await supabase
  .from('posts')
  .select('*')

if (error) {
  console.error('Error:', error.message)
  // Handle error
  return
}

// Use data
console.log('Posts:', data)
```

## Row Level Security (RLS)

All database operations are subject to RLS policies. Attempting unauthorized operations will result in an error:

```typescript
// This will fail if the user is not the post author
const { error } = await supabase
  .from('posts')
  .update({ title: 'New Title' })
  .eq('id', postId)

if (error) {
  console.error('Unauthorized:', error.message)
}
```

## Rate Limiting

Supabase has built-in rate limiting. For production applications, consider implementing additional rate limiting:

- API requests: 100 requests per second per IP
- Authentication: 30 requests per hour per IP
- Storage uploads: 100 uploads per hour per user

## Best Practices

1. **Always check for errors** after database operations
2. **Use transactions** for operations that modify multiple tables
3. **Implement optimistic updates** for better UX
4. **Cache frequently accessed data** on the client
5. **Use select() to limit returned columns** for better performance
6. **Implement pagination** for large datasets
7. **Use indexes** for frequently queried columns (already implemented)
8. **Monitor query performance** in Supabase dashboard

## TypeScript Types

All database types are defined in `lib/types/database.ts`:

```typescript
import type { Post, Profile, PostWithAuthor } from '@/lib/types/database'

// Use in your components
const [posts, setPosts] = useState<PostWithAuthor[]>([])
```

## Common Patterns

### Loading State

```typescript
const [loading, setLoading] = useState(true)

const loadData = async () => {
  setLoading(true)
  try {
    const { data, error } = await supabase.from('posts').select('*')
    if (error) throw error
    setPosts(data)
  } catch (error) {
    console.error('Error:', error)
  } finally {
    setLoading(false)
  }
}
```

### Optimistic Updates

```typescript
const handleUpdate = async (postId: string, updates: Partial<Post>) => {
  // Update UI immediately
  setPosts(posts.map(p => p.id === postId ? { ...p, ...updates } : p))
  
  // Update database
  const { error } = await supabase
    .from('posts')
    .update(updates)
    .eq('id', postId)
  
  if (error) {
    // Revert on error
    loadPosts()
    toast.error('Failed to update')
  }
}
```

## Support

For more information:
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript)
- [Supabase Auth](https://supabase.com/docs/guides/auth)
- [Supabase Storage](https://supabase.com/docs/guides/storage)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
