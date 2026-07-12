import type { SequenceInfo } from "@/data/sequences"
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

export function ViewSequenceDrawer({
  sequence,
  open,
  onOpenChange,
}: {
  sequence: SequenceInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View sequence</DrawerTitle>
          <DrawerDescription>
            Details of{" "}
            <strong>
              {sequence.schema}.{sequence.name}
            </strong>
            .
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <ReadOnlyField label="Name" value={sequence.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField label="Schema" value={sequence.schema} />
            <ReadOnlyField label="Owner" value={sequence.owner} />
            <ReadOnlyField label="Data type" value={sequence.dataType} />
            <ReadOnlyField
              label="Last value"
              value={sequence.lastValue ?? "—"}
            />
            <ReadOnlyField label="Start" value={sequence.startValue} />
            <ReadOnlyField label="Increment" value={sequence.incrementBy} />
            <ReadOnlyField label="Min value" value={sequence.minValue} />
            <ReadOnlyField label="Max value" value={sequence.maxValue} />
            <ReadOnlyField label="Cache" value={sequence.cacheSize} />
            <ReadOnlyField
              label="Cycle"
              value={sequence.cycle ? "yes" : "no"}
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
