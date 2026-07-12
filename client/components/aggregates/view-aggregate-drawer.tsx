import type { AggregateInfo } from "@/data/aggregates"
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

export function ViewAggregateDrawer({
  aggregate,
  open,
  onOpenChange,
}: {
  aggregate: AggregateInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View aggregate</DrawerTitle>
          <DrawerDescription>
            Details of{" "}
            <strong>
              {aggregate.schema}.{aggregate.name}({aggregate.arguments})
            </strong>
            .
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <ReadOnlyField label="Name" value={aggregate.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField label="Schema" value={aggregate.schema} />
            <ReadOnlyField label="Owner" value={aggregate.owner} />
            <ReadOnlyField
              label="Input types"
              value={aggregate.arguments || "*"}
              className="sm:col-span-2"
            />
            <ReadOnlyField
              label="Transition function"
              value={aggregate.transitionFunction}
            />
            <ReadOnlyField label="State type" value={aggregate.stateType} />
            <ReadOnlyField
              label="Final function"
              value={aggregate.finalFunction ?? "—"}
            />
            <ReadOnlyField
              label="Initial condition"
              value={aggregate.initialCondition ?? "—"}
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
