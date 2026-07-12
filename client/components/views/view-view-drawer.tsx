import type { ViewInfo } from "@/data/views"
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

export function ViewViewDrawer({
  view,
  open,
  onOpenChange,
}: {
  view: ViewInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View view</DrawerTitle>
          <DrawerDescription>
            Details of{" "}
            <strong>
              {view.schema}.{view.name}
            </strong>
            .
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <ReadOnlyField label="Name" value={view.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField label="Schema" value={view.schema} />
            <ReadOnlyField label="Owner" value={view.owner} />
            <ReadOnlyField
              label="Security invoker"
              value={view.securityInvoker ? "yes" : "no"}
            />
            <ReadOnlyField
              label="Comment"
              value={view.comment ?? "—"}
            />
          </div>
          <Field>
            <FieldTitle className="text-xs">Definition</FieldTitle>
            <SqlPreview sql={view.definition} className="h-40" />
          </Field>
        </FieldGroup>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
