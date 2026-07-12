import type { TriggerInfo } from "@/data/triggers"
import { SqlPreview } from "@/components/query/sql-preview"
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

export function ViewTriggerDrawer({
  trigger,
  open,
  onOpenChange,
}: {
  trigger: TriggerInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View trigger</DrawerTitle>
          <DrawerDescription>
            Details of <strong>{trigger.name}</strong> on{" "}
            <strong>
              {trigger.schema}.{trigger.table}
            </strong>
            .
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <ReadOnlyField label="Name" value={trigger.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField
              label="Table"
              value={`${trigger.schema}.${trigger.table}`}
              className="sm:col-span-2"
            />
            <ReadOnlyField label="Timing" value={trigger.timing} />
            <ReadOnlyField label="Events" value={trigger.events} />
            <ReadOnlyField label="For each" value={trigger.level} />
            <ReadOnlyField label="Status" value={trigger.enabled} />
            <ReadOnlyField
              label="Function"
              value={trigger.function}
              className="sm:col-span-2"
            />
          </div>
          <Field>
            <FieldTitle className="text-xs">Definition</FieldTitle>
            <SqlPreview sql={trigger.definition} className="h-40" />
          </Field>
        </FieldGroup>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
