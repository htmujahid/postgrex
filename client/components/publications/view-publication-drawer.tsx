import type { PublicationInfo } from "@/data/publications"
import { enabledOperations } from "@/lib/sql/publication"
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

export function ViewPublicationDrawer({
  publication,
  open,
  onOpenChange,
}: {
  publication: PublicationInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View publication</DrawerTitle>
          <DrawerDescription>
            Details of <strong>{publication.name}</strong>.
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <ReadOnlyField label="Name" value={publication.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField
              label="Owner"
              value={publication.owner}
              className="sm:col-span-2"
            />
            <ReadOnlyField
              label="All tables"
              value={yesNo(publication.allTables)}
            />
            <ReadOnlyField
              label="Operations"
              value={enabledOperations(publication).join(", ") || "—"}
            />
            <ReadOnlyField
              label="Via partition root"
              value={yesNo(publication.viaPartitionRoot)}
            />
            <ReadOnlyField
              label="Tables"
              value={
                publication.allTables
                  ? "all"
                  : publication.tables.join(", ") || "—"
              }
              className="sm:col-span-2"
            />
            <ReadOnlyField
              label="Schemas"
              value={publication.schemas.join(", ") || "—"}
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
