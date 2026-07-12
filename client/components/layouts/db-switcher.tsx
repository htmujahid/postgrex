import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { connectionQuery, switchDatabase } from "@/data/connection"
import { databasesQuery } from "@/data/databases"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { ChevronsUpDownIcon, DatabaseIcon } from "lucide-react"

export function DbSwitcher() {
  const { isMobile } = useSidebar()
  const queryClient = useQueryClient()
  const { data: connection } = useQuery(connectionQuery)
  const { data: databases = [] } = useQuery(databasesQuery)

  const switchDb = useMutation({
    mutationFn: switchDatabase,
    onSuccess: () => queryClient.invalidateQueries(),
  })

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                className="data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground"
              />
            }
          >
            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
              <DatabaseIcon />
            </div>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">
                {connection?.database ?? "not connected"}
              </span>
              <span className="truncate text-xs">
                Postgres
              </span>
            </div>
            <ChevronsUpDownIcon className="ml-auto" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-fit"
            align="start"
            side={isMobile ? "bottom" : "right"}
            sideOffset={4}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                Databases
              </DropdownMenuLabel>
              {databases.map((database, index) => (
                <DropdownMenuItem
                  key={database.name}
                  onClick={() => {
                    if (database.name !== connection?.database) {
                      switchDb.mutate(database.name)
                    }
                  }}
                  className="gap-2 p-2"
                >
                  <div className="flex size-6 items-center justify-center rounded-md border">
                    <DatabaseIcon className="size-4" />
                  </div>
                  {database.name}
                  <DropdownMenuShortcut>⌘{index + 1}</DropdownMenuShortcut>
                </DropdownMenuItem>
              ))}
              {databases.length === 0 && (
                <DropdownMenuItem disabled className="gap-2 p-2">
                  No databases
                </DropdownMenuItem>
              )}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
