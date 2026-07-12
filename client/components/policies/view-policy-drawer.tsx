import type { PolicyInfo } from "@/data/policies"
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

export function ViewPolicyDrawer({
  policy,
  open,
  onOpenChange,
}: {
  policy: PolicyInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View policy</DrawerTitle>
          <DrawerDescription>
            Details of <strong>{policy.name}</strong> on{" "}
            <strong>
              {policy.schema}.{policy.table}
            </strong>
            .
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <ReadOnlyField label="Name" value={policy.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField
              label="Table"
              value={`${policy.schema}.${policy.table}`}
              className="sm:col-span-2"
            />
            <ReadOnlyField label="Command" value={policy.command} />
            <ReadOnlyField
              label="Type"
              value={policy.permissive ? "permissive" : "restrictive"}
            />
            <ReadOnlyField
              label="Roles"
              value={policy.roles.join(", ") || "PUBLIC"}
              className="sm:col-span-2"
            />
            <ReadOnlyField
              label="Using"
              value={policy.using ?? "—"}
              className="sm:col-span-2"
            />
            <ReadOnlyField
              label="With check"
              value={policy.withCheck ?? "—"}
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
