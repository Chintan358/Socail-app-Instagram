// Temporary sample data for Phase 3 UI development.
// Replaced by live Django REST API calls in Phase 5.

export const SAMPLE_CURRENT_USER = {
  id: 1,
  username: 'alex_morgan',
  full_name: 'Alex Morgan',
  email: 'alex@example.com',
  avatar_url:
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  bio: 'Product designer & weekend photographer. Capturing light and minimal spaces.',
  website: 'https://alexmorgan.design',
  location: 'San Francisco, CA',
  followers_count: 1240,
  following_count: 318,
  posts_count: 24,
}

export const SAMPLE_SUGGESTED_USERS = [
  {
    id: 2,
    username: 'maya_chen',
    full_name: 'Maya Chen',
    avatar_url:
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
    is_following: false,
  },
  {
    id: 3,
    username: 'liam_k',
    full_name: 'Liam Kowalski',
    avatar_url:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    is_following: false,
  },
  {
    id: 4,
    username: 'sofia_r',
    full_name: 'Sofia Rodriguez',
    avatar_url:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
    is_following: true,
  },
]

export const SAMPLE_POSTS = [
  {
    id: 101,
    author: {
      id: 2,
      username: 'maya_chen',
      full_name: 'Maya Chen',
      avatar_url:
        'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
    },
    image_url:
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900&auto=format&fit=crop&q=80',
    caption: 'Early morning mist over the valley. Worth the 5 AM hike.',
    likes_count: 142,
    comments_count: 18,
    is_liked: false,
    is_bookmarked: false,
    created_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
  },
  {
    id: 102,
    author: {
      id: 3,
      username: 'liam_k',
      full_name: 'Liam Kowalski',
      avatar_url:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    },
    image_url:
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900&auto=format&fit=crop&q=80',
    caption: 'Clean desk, hot coffee, shipping new features all afternoon.',
    likes_count: 89,
    comments_count: 9,
    is_liked: true,
    is_bookmarked: true,
    created_at: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
  },
  {
    id: 103,
    author: {
      id: 1,
      username: 'alex_morgan',
      full_name: 'Alex Morgan',
      avatar_url:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    },
    image_url:
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=900&auto=format&fit=crop&q=80',
    caption: 'Afternoon shadows in the studio.',
    likes_count: 215,
    comments_count: 24,
    is_liked: false,
    is_bookmarked: false,
    created_at: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
  },
]

export const SAMPLE_NOTIFICATIONS = [
  {
    id: 1,
    actor: SAMPLE_SUGGESTED_USERS[0],
    notification_type: 'like',
    post_id: 103,
    is_read: false,
    created_at: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
  },
  {
    id: 2,
    actor: SAMPLE_SUGGESTED_USERS[1],
    notification_type: 'follow',
    post_id: null,
    is_read: false,
    created_at: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
  },
]

export const SAMPLE_CONVERSATIONS = [
  {
    id: 1,
    other_user: SAMPLE_SUGGESTED_USERS[0],
    last_message: {
      content: 'Loved the lighting on your latest studio shot!',
      created_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
      sender_id: 2,
    },
    unread_count: 1,
  },
  {
    id: 2,
    other_user: SAMPLE_SUGGESTED_USERS[1],
    last_message: {
      content: 'Let us catch up this weekend.',
      created_at: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
      sender_id: 1,
    },
    unread_count: 0,
  },
]
