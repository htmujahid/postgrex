import {
  Controller,
  type Control,
  type FieldPathByValue,
  type FieldValues,
} from "react-hook-form"

import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export function TextField<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  type,
  min,
  disabled,
  className,
}: {
  control: Control<TFieldValues>
  name: FieldPathByValue<TFieldValues, string>
  label: React.ReactNode
  placeholder?: string
  type?: React.ComponentProps<"input">["type"]
  min?: number
  disabled?: boolean
  className?: string
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className={className}>
          <FieldLabel htmlFor={field.name} className="text-xs">
            {label}
          </FieldLabel>
          <Input
            {...field}
            value={field.value as string}
            id={field.name}
            placeholder={placeholder}
            type={type}
            min={min}
            disabled={disabled}
            aria-invalid={fieldState.invalid}
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  )
}
