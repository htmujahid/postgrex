import type { UserMappingInfo } from "@/data/user-mappings"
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

export function ViewUserMappingDrawer({
  mapping,
  open,
  onOpenChange,
}: {
  mapping: UserMappingInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View user mapping</DrawerTitle>
          <DrawerDescription>
            Details of the mapping for <strong>{mapping.user}</strong> on{" "}
            <strong>{mapping.server}</strong>.
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField label="User" value={mapping.user} />
            <ReadOnlyField label="Server" value={mapping.server} />
            <ReadOnlyField
              label="Options"
              value={mapping.options?.join(", ") ?? "—"}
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
