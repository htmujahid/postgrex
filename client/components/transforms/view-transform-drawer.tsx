import type { TransformInfo } from "@/data/transforms"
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

export function ViewTransformDrawer({
  transform,
  open,
  onOpenChange,
}: {
  transform: TransformInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View transform</DrawerTitle>
          <DrawerDescription>
            Details of the transform for <strong>{transform.type}</strong> in{" "}
            <strong>{transform.language}</strong>.
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField label="Type" value={transform.type} />
            <ReadOnlyField label="Language" value={transform.language} />
            <ReadOnlyField
              label="From SQL function"
              value={transform.fromSql ?? "—"}
              className="sm:col-span-2"
            />
            <ReadOnlyField
              label="To SQL function"
              value={transform.toSql ?? "—"}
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
