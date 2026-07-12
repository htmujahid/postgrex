import type { OperatorClassInfo } from "@/data/operator-classes"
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

export function ViewOperatorClassDrawer({
  operatorClass,
  open,
  onOpenChange,
}: {
  operatorClass: OperatorClassInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View operator class</DrawerTitle>
          <DrawerDescription>
            Details of{" "}
            <strong>
              {operatorClass.schema}.{operatorClass.name}
            </strong>
            .
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <ReadOnlyField label="Name" value={operatorClass.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField label="Schema" value={operatorClass.schema} />
            <ReadOnlyField label="Owner" value={operatorClass.owner} />
            <ReadOnlyField label="Access method" value={operatorClass.method} />
            <ReadOnlyField label="Input type" value={operatorClass.inputType} />
            <ReadOnlyField
              label="Default for input type"
              value={operatorClass.isDefault ? "yes" : "no"}
            />
            <ReadOnlyField label="Family" value={operatorClass.family} />
          </div>
        </FieldGroup>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
