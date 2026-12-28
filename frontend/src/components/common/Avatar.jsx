export default function Avatar({
  src,
  alt = 'User avatar',
  size = 'md',
  className = '',
}) {
  const sizes = {
    xs: 'h-7 w-7 text-xs',
    sm: 'h-9 w-9 text-sm',
    md: 'h-11 w-11 text-base',
    lg: 'h-16 w-16 text-xl',
    xl: 'h-24 w-24 text-2xl',
  }

  const initials = (alt || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        className={`${sizes[size] || sizes.md} shrink-0 rounded-full object-cover ring-1 ring-slate-200 ${className}`}
      />
    )
  }

  return (
    <div
      aria-label={alt}
      className={`${sizes[size] || sizes.md} flex shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700 ring-1 ring-indigo-200 ${className}`}
    >
      {initials}
    </div>
  )
}
