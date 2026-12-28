export function PostSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-slate-200" />
        <div className="space-y-1.5">
          <div className="h-3.5 w-28 rounded bg-slate-200" />
          <div className="h-3 w-16 rounded bg-slate-100" />
        </div>
      </div>
      <div className="mt-4 aspect-[4/3] w-full rounded-xl bg-slate-200" />
      <div className="mt-4 space-y-2">
        <div className="h-3.5 w-3/4 rounded bg-slate-200" />
        <div className="h-3.5 w-1/2 rounded bg-slate-100" />
      </div>
    </div>
  )
}

export function UserRowSkeleton() {
  return (
    <div className="flex animate-pulse items-center justify-between py-2">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-full bg-slate-200" />
        <div className="space-y-1.5">
          <div className="h-3 w-24 rounded bg-slate-200" />
          <div className="h-2.5 w-16 rounded bg-slate-100" />
        </div>
      </div>
      <div className="h-7 w-16 rounded-lg bg-slate-200" />
    </div>
  )
}
