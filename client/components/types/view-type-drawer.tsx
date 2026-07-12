import type { TypeInfo } from "@/data/types"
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

export function ViewTypeDrawer({
  type,
  open,
  onOpenChange,
}: {
  type: TypeInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View type</DrawerTitle>
          <DrawerDescription>
            Details of{" "}
            <strong>
              {type.schema}.{type.name}
            </strong>{" "}
            ({type.kind} type).
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <ReadOnlyField label="Name" value={type.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField label="Schema" value={type.schema} />
            <ReadOnlyField label="Kind" value={type.kind} />
            <ReadOnlyField label="Owner" value={type.owner} />
            <ReadOnlyField label="Comment" value={type.comment ?? "—"} />
            {type.kind === "enum" && (
              <ReadOnlyField
                label="Labels"
                value={type.labels?.join(", ") || "—"}
                className="sm:col-span-2"
              />
            )}
            {type.kind === "composite" &&
              (type.attributes ?? []).map((attribute, index) => (
                <ReadOnlyField
                  key={attribute}
                  label={`Attribute ${index + 1}`}
                  value={attribute}
                />
              ))}
            {type.kind === "range" && (
              <ReadOnlyField
                label="Subtype"
                value={type.subtype ?? "—"}
                className="sm:col-span-2"
              />
            )}
          </div>
        </FieldGroup>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
