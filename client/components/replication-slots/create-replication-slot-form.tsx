import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import { createReplicationSlotSql } from "@/lib/sql/replication-slot"
import { toCreateReplicationSlotOptions } from "@/components/replication-slots/replication-slot-sql"
import { SelectField } from "@/components/form/select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createReplicationSlotFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  type: z.enum(["physical", "logical"]),
  plugin: z.string(),
  temporary: z.boolean(),
  two_phase: z.boolean(),
  reserve_wal: z.boolean(),
})

export type CreateReplicationSlotFormValues = z.infer<
  typeof createReplicationSlotFormSchema
>

const slotTypes = [{ name: "physical" }, { name: "logical" }]

export function CreateReplicationSlotForm({
  onSubmit,
  header,
  footer,
  className,
}: {
  onSubmit: (values: CreateReplicationSlotFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateReplicationSlotFormValues>({
    resolver: zodResolver(createReplicationSlotFormSchema),
    defaultValues: {
      name: "",
      type: "logical",
      plugin: "",
      temporary: false,
      two_phase: false,
      reserve_wal: false,
    },
  })

  const values = form.watch()
  const physical = values.type === "physical"
  let previewSql: string
  try {
    previewSql = createReplicationSlotSql(
      toCreateReplicationSlotOptions(values),
    )
  } catch {
    previewSql = "-- Enter a slot name"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <TextField control={form.control} name="name" label="Name" />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            control={form.control}
            name="type"
            label="Type"
            placeholder="logical"
            options={slotTypes}
          />
          {physical ? (
            <SwitchField
              control={form.control}
              name="reserve_wal"
              label="Reserve WAL immediately"
            />
          ) : (
            <TextField
              control={form.control}
              name="plugin"
              label="Output plugin"
              placeholder="pgoutput"
            />
          )}
          <SwitchField
            control={form.control}
            name="temporary"
            label="Temporary"
          />
          {!physical && (
            <SwitchField
              control={form.control}
              name="two_phase"
              label="Two-phase decoding"
            />
          )}
        </div>
      </FieldGroup>
      <Field className="border-t p-4">
        <FieldTitle className="text-xs">SQL</FieldTitle>
        <SqlPreview sql={previewSql} className="h-32" />
      </Field>
      {footer}
    </form>
  )
}
