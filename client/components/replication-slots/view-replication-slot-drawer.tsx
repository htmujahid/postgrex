import type { ReplicationSlotInfo } from "@/data/replication-slots"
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

export function ViewReplicationSlotDrawer({
  slot,
  open,
  onOpenChange,
}: {
  slot: ReplicationSlotInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View replication slot</DrawerTitle>
          <DrawerDescription>
            Details of <strong>{slot.name}</strong>.
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <ReadOnlyField label="Name" value={slot.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField label="Type" value={slot.slotType} />
            <ReadOnlyField label="Output plugin" value={slot.plugin ?? "—"} />
            <ReadOnlyField label="Database" value={slot.database ?? "—"} />
            <ReadOnlyField label="Active" value={yesNo(slot.active)} />
            <ReadOnlyField label="Temporary" value={yesNo(slot.temporary)} />
            <ReadOnlyField label="Two-phase" value={yesNo(slot.twoPhase)} />
            <ReadOnlyField label="WAL status" value={slot.walStatus ?? "—"} />
            <ReadOnlyField
              label="Retained WAL"
              value={slot.retainedWal ?? "—"}
            />
            <ReadOnlyField
              label="Restart LSN"
              value={slot.restartLsn ?? "—"}
            />
            <ReadOnlyField
              label="Confirmed flush LSN"
              value={slot.confirmedFlushLsn ?? "—"}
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
