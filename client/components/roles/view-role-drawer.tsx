import type { RoleInfo } from "@/data/roles"
import { roleAttributes } from "@/components/roles/role-attributes"
import { Badge } from "@/components/ui/badge"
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

export function ViewRoleDrawer({
  role,
  open,
  onOpenChange,
}: {
  role: RoleInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View role</DrawerTitle>
          <DrawerDescription>
            Details of <strong>{role.name}</strong>
            {role.isCurrent && " (current role)"}.
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <ReadOnlyField label="Name" value={role.name} />
          <Field>
            <FieldTitle className="text-xs">Attributes</FieldTitle>
            <div className="flex flex-wrap gap-1">
              {roleAttributes(role).length ? (
                roleAttributes(role).map((attribute) => (
                  <Badge key={attribute} variant="outline">
                    {attribute}
                  </Badge>
                ))
              ) : (
                <span className="text-xs text-muted-foreground">
                  no special attributes
                </span>
              )}
            </div>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField
              label="Member of"
              value={role.memberOf.join(", ") || "—"}
              className="sm:col-span-2"
            />
            <ReadOnlyField label="Can login" value={yesNo(role.login)} />
            <ReadOnlyField label="Superuser" value={yesNo(role.superuser)} />
            <ReadOnlyField
              label="Create databases"
              value={yesNo(role.createDb)}
            />
            <ReadOnlyField
              label="Create roles"
              value={yesNo(role.createRole)}
            />
            <ReadOnlyField
              label="Inherit privileges"
              value={yesNo(role.inherit)}
            />
            <ReadOnlyField
              label="Replication"
              value={yesNo(role.replication)}
            />
            <ReadOnlyField label="Bypass RLS" value={yesNo(role.bypassRls)} />
            <ReadOnlyField
              label="Connection limit"
              value={
                role.connectionLimit === -1
                  ? "unlimited"
                  : role.connectionLimit
              }
            />
            <ReadOnlyField
              label="Valid until"
              value={role.validUntil ?? "infinity"}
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
