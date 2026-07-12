import type { ConversionInfo } from "@/data/conversions"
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

export function ViewConversionDrawer({
  conversion,
  open,
  onOpenChange,
}: {
  conversion: ConversionInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View conversion</DrawerTitle>
          <DrawerDescription>
            Details of{" "}
            <strong>
              {conversion.schema}.{conversion.name}
            </strong>
            .
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <ReadOnlyField label="Name" value={conversion.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField label="Schema" value={conversion.schema} />
            <ReadOnlyField label="Owner" value={conversion.owner} />
            <ReadOnlyField
              label="Source encoding"
              value={conversion.forEncoding}
            />
            <ReadOnlyField
              label="Destination encoding"
              value={conversion.toEncoding}
            />
            <ReadOnlyField
              label="Function"
              value={conversion.function}
              className="sm:col-span-2"
            />
            <ReadOnlyField
              label="Default conversion"
              value={conversion.isDefault ? "yes" : "no"}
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
