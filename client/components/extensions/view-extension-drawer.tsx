import type { ExtensionInfo } from "@/data/extensions"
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

export function ViewExtensionDrawer({
  extension,
  open,
  onOpenChange,
}: {
  extension: ExtensionInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View extension</DrawerTitle>
          <DrawerDescription>
            Details of <strong>{extension.name}</strong>.
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <ReadOnlyField label="Name" value={extension.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField label="Version" value={extension.version} />
            <ReadOnlyField
              label="Default version"
              value={extension.defaultVersion ?? "—"}
            />
            <ReadOnlyField label="Schema" value={extension.schema} />
            <ReadOnlyField
              label="Relocatable"
              value={extension.relocatable ? "yes" : "no"}
            />
            <ReadOnlyField
              label="Comment"
              value={extension.comment ?? "—"}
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
