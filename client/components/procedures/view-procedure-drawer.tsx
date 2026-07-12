import type { ProcedureInfo } from "@/data/procedures"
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

export function ViewProcedureDrawer({
  procedure,
  open,
  onOpenChange,
}: {
  procedure: ProcedureInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View procedure</DrawerTitle>
          <DrawerDescription>
            Details of{" "}
            <strong>
              {procedure.schema}.{procedure.name}({procedure.arguments})
            </strong>
            .
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <ReadOnlyField label="Name" value={procedure.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField label="Schema" value={procedure.schema} />
            <ReadOnlyField label="Owner" value={procedure.owner} />
            <ReadOnlyField
              label="Arguments"
              value={procedure.arguments || "—"}
              className="sm:col-span-2"
            />
            <ReadOnlyField label="Language" value={procedure.language} />
            <ReadOnlyField
              label="Security"
              value={procedure.securityDefiner ? "definer" : "invoker"}
            />
          </div>
          <Field>
            <FieldTitle className="text-xs">Definition</FieldTitle>
            <SqlPreview sql={procedure.definition} className="h-64" />
          </Field>
        </FieldGroup>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
