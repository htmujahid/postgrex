import * as React from "react"

import { NavMain } from "@/components/layouts/nav-main"
import { NavPrimary } from "@/components/layouts/nav-primary"
import { NavSecondary } from "@/components/layouts/nav-secondary"
import { NavUser } from "@/components/layouts/nav-user"
import { DbSwitcher } from "@/components/layouts/db-switcher"
import { CommandPalette } from "@/components/layouts/command-palette"
import { navData } from "@/components/layouts/nav-data"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <DbSwitcher />
        <CommandPalette />
      </SidebarHeader>
      <SidebarContent>
        <NavPrimary items={navData.navPrimary} />
        <NavMain items={navData.navMain} />
        <NavSecondary items={navData.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={navData.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
