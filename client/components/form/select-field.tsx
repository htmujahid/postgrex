import {
  Controller,
  type Control,
  type FieldPathByValue,
  type FieldValues,
} from "react-hook-form"

import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export type SelectFieldOption = { name: string }

export type SelectFieldGroup = { label: string; options: SelectFieldOption[] }

export function SelectField<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  options,
  groups,
  className,
}: {
  control: Control<TFieldValues>
  name: FieldPathByValue<TFieldValues, string>
  label: string
  placeholder: string
  options?: SelectFieldOption[] | undefined
  groups?: SelectFieldGroup[]
  className?: string
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const value = field.value as string
        return (
          <Field data-invalid={fieldState.invalid} className={className}>
            <FieldLabel htmlFor={field.name} className="text-xs">
              {label}
            </FieldLabel>
            <Select
              name={field.name}
              value={value === "" ? null : value}
              onValueChange={(next) => field.onChange(next ?? "")}
            >
              <SelectTrigger
                id={field.name}
                className="w-full"
                onBlur={field.onBlur}
                aria-invalid={fieldState.invalid}
              >
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
              <SelectContent>
                {groups ? (
                  groups
                    .filter((group) => group.options.length)
                    .map((group) => (
                      <SelectGroup key={group.label}>
                        <SelectLabel>{group.label}</SelectLabel>
                        {group.options.map((option) => (
                          <SelectItem key={option.name} value={option.name}>
                            {option.name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    ))
                ) : (
                  <SelectGroup>
                    {(options ?? []).map((option) => (
                      <SelectItem key={option.name} value={option.name}>
                        {option.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                )}
              </SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )
      }}
    />
  )
}
