import { quoteLiteral } from "@/lib/sql/utils"

export type CreateReplicationSlotOptions = {
  name: string
  type: "physical" | "logical"
  plugin?: string
  temporary?: boolean
  twoPhase?: boolean
  reserveWal?: boolean
}

export function createReplicationSlotSql(
  options: CreateReplicationSlotOptions,
): string {
  if (!options.name) {
    throw new Error("Slot name must not be empty")
  }
  const args = [quoteLiteral(options.name)]
  if (options.type === "physical") {
    if (options.reserveWal) args.push("immediately_reserve => true")
    if (options.temporary) args.push("temporary => true")
    return `SELECT * FROM pg_create_physical_replication_slot(${args.join(", ")})`
  }
  args.push(quoteLiteral(options.plugin || "pgoutput"))
  if (options.temporary) args.push("temporary => true")
  if (options.twoPhase) args.push("two_phase => true")
  return `SELECT * FROM pg_create_logical_replication_slot(${args.join(", ")})`
}

export function dropReplicationSlotSql(name: string): string {
  return `SELECT pg_drop_replication_slot(${quoteLiteral(name)})`
}
