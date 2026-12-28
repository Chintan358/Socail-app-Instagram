import { Heart, MessageCircle } from 'lucide-react'
import { formatCount } from '../../utils/formatters'

export default function PostGrid({ posts, onSelectPost }) {
  return (
    <div className="grid grid-cols-3 gap-1.5 sm:gap-3">
      {posts.map((post) => (
        <button
          key={post.id}
          type="button"
          onClick={() => onSelectPost && onSelectPost(post)}
          className="group relative aspect-square overflow-hidden rounded-lg bg-slate-100 sm:rounded-xl"
        >
          <img
            src={post.image_url}
            alt={post.caption || 'Post'}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 flex items-center justify-center gap-4 bg-slate-900/45 text-white opacity-0 transition group-hover:opacity-100">
            <span className="flex items-center gap-1 text-sm font-semibold">
              <Heart className="h-4 w-4 fill-white" />
              {formatCount(post.likes_count)}
            </span>
            <span className="flex items-center gap-1 text-sm font-semibold">
              <MessageCircle className="h-4 w-4 fill-white" />
              {formatCount(post.comments_count)}
            </span>
          </div>
        </button>
      ))}
    </div>
  )
}
