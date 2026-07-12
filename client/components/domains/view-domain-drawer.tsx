import type { DomainInfo } from "@/data/domains"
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

export function ViewDomainDrawer({
  domain,
  open,
  onOpenChange,
}: {
  domain: DomainInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View domain</DrawerTitle>
          <DrawerDescription>
            Details of{" "}
            <strong>
              {domain.schema}.{domain.name}
            </strong>
            .
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <ReadOnlyField label="Name" value={domain.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField label="Schema" value={domain.schema} />
            <ReadOnlyField label="Base type" value={domain.baseType} />
            <ReadOnlyField
              label="Not null"
              value={domain.notNull ? "yes" : "no"}
            />
            <ReadOnlyField label="Default" value={domain.default ?? "—"} />
            {(domain.checks ?? []).map((check, index) => (
              <ReadOnlyField
                key={check}
                label={`Check ${index + 1}`}
                value={check}
                className="sm:col-span-2"
              />
            ))}
            <ReadOnlyField label="Owner" value={domain.owner} />
            <ReadOnlyField label="Comment" value={domain.comment ?? "—"} />
          </div>
        </FieldGroup>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
