import type { OperatorInfo } from "@/data/operators"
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

export function ViewOperatorDrawer({
  operator,
  open,
  onOpenChange,
}: {
  operator: OperatorInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View operator</DrawerTitle>
          <DrawerDescription>
            Details of{" "}
            <strong>
              {operator.schema}.{operator.name}
            </strong>
            .
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <ReadOnlyField label="Name" value={operator.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField label="Schema" value={operator.schema} />
            <ReadOnlyField label="Owner" value={operator.owner} />
            <ReadOnlyField
              label="Left type"
              value={operator.leftType ?? "—"}
            />
            <ReadOnlyField
              label="Right type"
              value={operator.rightType ?? "—"}
            />
            <ReadOnlyField label="Result type" value={operator.resultType} />
            <ReadOnlyField label="Function" value={operator.function} />
          </div>
        </FieldGroup>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
