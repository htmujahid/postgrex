import type { SubscriptionInfo } from "@/data/subscriptions"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

function ReadOnlyField({
  label,
  value,
  className,
}: {
  label: string
  value: string | number
  className?: string
}) {
  return (
    <Field className={className}>
      <FieldTitle className="text-xs">{label}</FieldTitle>
      <Input value={value} readOnly />
    </Field>
  )
}

export function ViewSubscriptionDrawer({
  subscription,
  open,
  onOpenChange,
}: {
  subscription: SubscriptionInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View subscription</DrawerTitle>
          <DrawerDescription>
            Details of <strong>{subscription.name}</strong>.
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <ReadOnlyField label="Name" value={subscription.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField label="Owner" value={subscription.owner} />
            <ReadOnlyField
              label="Enabled"
              value={subscription.enabled ? "yes" : "no"}
            />
            <ReadOnlyField
              label="Connection"
              value={subscription.connection}
              className="sm:col-span-2"
            />
            <ReadOnlyField
              label="Publications"
              value={subscription.publications.join(", ")}
            />
            <ReadOnlyField
              label="Slot"
              value={subscription.slotName ?? "—"}
            />
          </div>
        </FieldGroup>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
