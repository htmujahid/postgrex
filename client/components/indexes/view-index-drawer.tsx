import type { IndexInfo } from "@/data/indexes"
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

const yesNo = (value: boolean) => (value ? "yes" : "no")

export function ViewIndexDrawer({
  index,
  open,
  onOpenChange,
}: {
  index: IndexInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View index</DrawerTitle>
          <DrawerDescription>
            Details of{" "}
            <strong>
              {index.schema}.{index.name}
            </strong>
            .
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <ReadOnlyField label="Name" value={index.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField label="Schema" value={index.schema} />
            <ReadOnlyField label="Table" value={index.table} />
            <ReadOnlyField label="Method" value={index.method} />
            <ReadOnlyField label="Size" value={index.size} />
            <ReadOnlyField label="Unique" value={yesNo(index.unique)} />
            <ReadOnlyField label="Primary" value={yesNo(index.primary)} />
          </div>
          <Field>
            <FieldTitle className="text-xs">Definition</FieldTitle>
            <SqlPreview sql={index.definition} className="h-32" />
          </Field>
        </FieldGroup>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
