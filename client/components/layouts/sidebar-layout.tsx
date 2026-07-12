import { Navigate, Outlet } from "react-router"
import { useQuery } from "@tanstack/react-query"

import { connectionQuery } from "@/data/connection"
import { ApiError } from "@/lib/api"
import { AppSidebar } from "@/components/layouts/app-sidebar"
import { SidebarLayoutSkeleton } from "@/components/layouts/sidebar-layout-skeleton"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"

export function SidebarLayout() {
  const { error, isPending } = useQuery(connectionQuery)

  if (isPending) {
    return <SidebarLayoutSkeleton />
  }

  if (error instanceof ApiError && error.status === 401) {
    return <Navigate to="/connect" replace />
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      {/* min-w-0 keeps wide content (e.g. query results) scrolling inside
          the inset instead of stretching the whole layout past the viewport */}
      <SidebarInset className="min-w-0">
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  )
}
