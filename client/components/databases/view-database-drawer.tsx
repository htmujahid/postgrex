import type { DatabaseInfo } from "@/data/databases"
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

export function ViewDatabaseDrawer({
  database,
  open,
  onOpenChange,
}: {
  database: DatabaseInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View database</DrawerTitle>
          <DrawerDescription>
            Details of <strong>{database.name}</strong>
            {database.isCurrent && " (current database)"}.
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <ReadOnlyField label="Name" value={database.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField
              label="Owner"
              value={database.owner}
              className="sm:col-span-2"
            />
            <ReadOnlyField label="Encoding" value={database.encoding} />
            <ReadOnlyField label="Collation" value={database.collation} />
            <ReadOnlyField label="Tablespace" value={database.tablespace} />
            <ReadOnlyField label="Connections" value={database.connections} />
            <ReadOnlyField
              label="Connection limit"
              value={
                database.connectionLimit === -1
                  ? "unlimited"
                  : database.connectionLimit
              }
            />
            <ReadOnlyField label="Size" value={database.size ?? "—"} />
            <ReadOnlyField
              label="Allow connections"
              value={database.allowConnections ? "yes" : "no"}
            />
            <ReadOnlyField
              label="Is template"
              value={database.isTemplate ? "yes" : "no"}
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
