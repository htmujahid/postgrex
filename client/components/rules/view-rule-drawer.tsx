import type { RuleInfo } from "@/data/rules"
import { SqlPreview } from "@/components/query/sql-preview"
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

export function ViewRuleDrawer({
  rule,
  open,
  onOpenChange,
}: {
  rule: RuleInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View rule</DrawerTitle>
          <DrawerDescription>
            Details of <strong>{rule.name}</strong> on{" "}
            <strong>
              {rule.schema}.{rule.table}
            </strong>
            .
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <ReadOnlyField label="Name" value={rule.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField
              label="Table"
              value={`${rule.schema}.${rule.table}`}
              className="sm:col-span-2"
            />
            <ReadOnlyField label="Event" value={rule.event} />
            <ReadOnlyField
              label="Instead"
              value={rule.instead ? "yes" : "no"}
            />
          </div>
          <Field>
            <FieldTitle className="text-xs">Definition</FieldTitle>
            <SqlPreview sql={rule.definition} className="h-40" />
          </Field>
        </FieldGroup>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
