import * as React from "react"

import { NavMain } from "@/components/layouts/nav-main"
import { NavPrimary } from "@/components/layouts/nav-primary"
import { NavSecondary } from "@/components/layouts/nav-secondary"
import { NavUser } from "@/components/layouts/nav-user"
import { DbSwitcher } from "@/components/layouts/db-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import {
  ActivityIcon,
  ArrowDownUpIcon,
  DatabaseIcon,
  FolderTreeIcon,
  LayoutDashboardIcon,
  ServerIcon,
  TerminalIcon,
  TerminalSquareIcon,
  WrenchIcon,
} from "lucide-react"

const data = {
  user: {
    name: "postgres",
    email: "postgres@localhost",
    avatar: "/avatars/postgres.jpg",
  },
  navPrimary: [
    {
      title: "Overview",
      url: "/",
      icon: <LayoutDashboardIcon />,
    },
    {
      title: "SQL Editor",
      url: "/query",
      icon: <TerminalSquareIcon />,
    },
    {
      title: "Terminal",
      url: "/terminal",
      icon: <TerminalIcon />,
    },
  ],
  navSecondary: [
    {
      title: "Import / Export",
      url: "/import-export",
      icon: <ArrowDownUpIcon />,
    },
  ],
  navMain: [
    {
      title: "Cluster",
      url: "#",
      icon: <ServerIcon />,
      items: [
        { title: "Databases", url: "/databases" },
        { title: "Roles", url: "/roles" },
        { title: "Tablespaces", url: "/tablespaces" },
        { title: "Replication Slots", url: "/replication-slots" },
      ],
    },
    {
      title: "Database",
      url: "#",
      icon: <DatabaseIcon />,
      items: [
        { title: "Schemas", url: "/schemas" },
        { title: "Extensions", url: "/extensions" },
        { title: "Event Triggers", url: "/event-triggers" },
        { title: "Casts", url: "/casts" },
        { title: "Languages", url: "/languages" },
        { title: "Transforms", url: "/transforms" },
        { title: "Access Methods", url: "/access-methods" },
        { title: "Foreign Data Wrappers", url: "/foreign-data-wrappers" },
        { title: "Foreign Servers", url: "/foreign-servers" },
        { title: "User Mappings", url: "/user-mappings" },
        { title: "Publications", url: "/publications" },
        { title: "Subscriptions", url: "/subscriptions" },
      ],
    },
    {
      title: "Schema",
      url: "#",
      icon: <FolderTreeIcon />,
      items: [
        { title: "Tables", url: "/tables" },
        { title: "Foreign Tables", url: "/foreign-tables" },
        { title: "Views", url: "/views" },
        { title: "Materialized Views", url: "/materialized-views" },
        { title: "Indexes", url: "/indexes" },
        { title: "Sequences", url: "/sequences" },
        { title: "Functions", url: "/functions" },
        { title: "Procedures", url: "/procedures" },
        { title: "Aggregates", url: "/aggregates" },
        { title: "Operators", url: "/operators" },
        { title: "Operator Classes", url: "/operator-classes" },
        { title: "Operator Families", url: "/operator-families" },
        { title: "Types", url: "/types" },
        { title: "Domains", url: "/domains" },
        { title: "Collations", url: "/collations" },
        { title: "Conversions", url: "/conversions" },
        { title: "Triggers", url: "/triggers" },
        { title: "Rules", url: "/rules" },
        { title: "Policies", url: "/policies" },
        { title: "Statistics Objects", url: "/statistics-objects" },
        { title: "TS Configurations", url: "/text-search-configurations" },
        { title: "TS Dictionaries", url: "/text-search-dictionaries" },
        { title: "TS Parsers", url: "/text-search-parsers" },
        { title: "TS Templates", url: "/text-search-templates" },
      ],
    },
    {
      title: "Monitoring",
      url: "#",
      icon: <ActivityIcon />,
      items: [
        { title: "Activity", url: "/activity" },
        { title: "Locks", url: "/locks" },
        { title: "Statistics", url: "/statistics" },
      ],
    },
    {
      title: "Administration",
      url: "#",
      icon: <WrenchIcon />,
      items: [
        { title: "Configuration", url: "/configuration" },
        { title: "Connections", url: "/connections" },
        { title: "Backups", url: "/backups" },
        { title: "Logs", url: "/logs" },
      ],
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <DbSwitcher />
      </SidebarHeader>
      <SidebarContent>
        <NavPrimary items={data.navPrimary} />
        <NavMain items={data.navMain} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
