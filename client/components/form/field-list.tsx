import {
  useFieldArray,
  type ArrayPath,
  type Control,
  type FieldArray,
  type FieldValues,
} from "react-hook-form"
import { PlusIcon, Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Field, FieldTitle } from "@/components/ui/field"

export function FieldList<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  addLabel,
  emptyRow,
  renderRow,
  className,
}: {
  control: Control<TFieldValues>
  name: ArrayPath<TFieldValues>
  label: string
  addLabel: string
  emptyRow: FieldArray<TFieldValues, ArrayPath<TFieldValues>>
  renderRow: (index: number) => React.ReactNode
  className?: string
}) {
  const { fields, append, remove } = useFieldArray({ control, name })
  return (
    <Field className={className}>
      <FieldTitle className="text-xs">{label}</FieldTitle>
      <div className="flex flex-col gap-2">
        {fields.map((row, index) => (
          <div key={row.id} className="flex items-end gap-2">
            <div className="flex-1">{renderRow(index)}</div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Remove ${label.toLowerCase()} row ${index + 1}`}
              onClick={() => remove(index)}
            >
              <Trash2Icon />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          onClick={() => append(emptyRow)}
        >
          <PlusIcon />
          {addLabel}
        </Button>
      </div>
    </Field>
  )
}
