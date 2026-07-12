import type { EventTriggerInfo } from "@/data/event-triggers"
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

export function ViewEventTriggerDrawer({
  trigger,
  open,
  onOpenChange,
}: {
  trigger: EventTriggerInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View event trigger</DrawerTitle>
          <DrawerDescription>
            Details of <strong>{trigger.name}</strong>.
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <ReadOnlyField label="Name" value={trigger.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField label="Event" value={trigger.event} />
            <ReadOnlyField label="Function" value={trigger.function} />
            <ReadOnlyField label="Status" value={trigger.enabled} />
            <ReadOnlyField label="Owner" value={trigger.owner} />
            <ReadOnlyField
              label="Command tags"
              value={trigger.tags?.join(", ") ?? "all commands"}
              className="sm:col-span-2"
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
