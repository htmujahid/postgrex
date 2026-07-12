import type { TableInfo } from "@/data/tables"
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

export function ViewTableDrawer({
  table,
  open,
  onOpenChange,
}: {
  table: TableInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View table</DrawerTitle>
          <DrawerDescription>
            Details of{" "}
            <strong>
              {table.schema}.{table.name}
            </strong>
            .
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <ReadOnlyField label="Name" value={table.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField label="Schema" value={table.schema} />
            <ReadOnlyField label="Owner" value={table.owner} />
            <ReadOnlyField label="Kind" value={table.kind} />
            <ReadOnlyField
              label="Rows (estimate)"
              value={table.rowEstimate.toLocaleString()}
            />
            <ReadOnlyField label="Size" value={table.size} />
            <ReadOnlyField label="Comment" value={table.comment ?? "—"} />
          </div>
        </FieldGroup>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
