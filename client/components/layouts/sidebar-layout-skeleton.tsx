import { Skeleton } from "@/components/ui/skeleton"

export function SidebarLayoutSkeleton() {
  return (
    <div className="flex min-h-svh w-full">
      <aside className="hidden w-64 shrink-0 flex-col gap-6 border-r bg-sidebar p-2 md:flex">
        {/* db switcher */}
        <div className="flex items-center gap-2 p-2">
          <Skeleton className="size-8" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>
        {/* primary nav */}
        <div className="space-y-2 px-2">
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-full" />
        </div>
        {/* platform group */}
        <div className="space-y-2 px-2">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-full" />
        </div>
        {/* footer nav + user */}
        <div className="mt-auto space-y-2 px-2 pb-2">
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-full" />
          <div className="flex items-center gap-2 pt-2">
            <Skeleton className="size-8 rounded-full" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="h-3 w-28" />
            </div>
          </div>
        </div>
      </aside>
      <main className="flex-1">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 p-8">
          {/* page header */}
          <div className="space-y-2">
            <Skeleton className="h-7 w-44" />
            <Skeleton className="h-4 w-72" />
          </div>
          {/* stat tiles */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
          {/* content block */}
          <div className="space-y-2">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
        </div>
      </main>
    </div>
  )
}
