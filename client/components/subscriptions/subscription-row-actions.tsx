import { useState } from "react"
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import type { SubscriptionInfo } from "@/data/subscriptions"
import { AlterSubscriptionDrawer } from "@/components/subscriptions/alter-subscription-drawer"
import { DropSubscriptionDialog } from "@/components/subscriptions/drop-subscription-dialog"
import { ViewSubscriptionDrawer } from "@/components/subscriptions/view-subscription-drawer"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type RowAction = "view" | "edit" | "delete"

export function SubscriptionRowActions({
  subscription,
}: {
  subscription: SubscriptionInfo
}) {
  const [action, setAction] = useState<RowAction | null>(null)

  const openFor = (name: RowAction) => (open: boolean) =>
    setAction(open ? name : null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label={`Actions for subscription ${subscription.name}`}
        >
          <EllipsisVerticalIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-48">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => setAction("view")}>
              <EyeIcon />
              View subscription
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAction("edit")}>
              <PencilIcon />
              Alter subscription…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setAction("delete")}
            >
              <Trash2Icon />
              Delete subscription…
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewSubscriptionDrawer
        subscription={subscription}
        open={action === "view"}
        onOpenChange={openFor("view")}
      />
      <AlterSubscriptionDrawer
        subscription={subscription}
        open={action === "edit"}
        onOpenChange={openFor("edit")}
      />
      <DropSubscriptionDialog
        subscription={subscription}
        open={action === "delete"}
        onOpenChange={openFor("delete")}
      />
    </>
  )
}
