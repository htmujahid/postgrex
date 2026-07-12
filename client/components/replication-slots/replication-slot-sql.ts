import type { CreateReplicationSlotOptions } from "@/lib/sql/replication-slot"
import type { CreateReplicationSlotFormValues } from "@/components/replication-slots/create-replication-slot-form"

export function toCreateReplicationSlotOptions(
  values: CreateReplicationSlotFormValues,
): CreateReplicationSlotOptions {
  const physical = values.type === "physical"
  return {
    name: values.name,
    type: physical ? "physical" : "logical",
    plugin: physical ? undefined : values.plugin || undefined,
    temporary: values.temporary || undefined,
    twoPhase: !physical && values.two_phase ? true : undefined,
    reserveWal: physical && values.reserve_wal ? true : undefined,
  }
}
