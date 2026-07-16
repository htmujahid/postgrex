import {
  Controller,
  type Control,
  type ControllerFieldState,
  type FieldPathByValue,
  type FieldValues,
} from "react-hook-form"

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"

import type { SelectFieldOption } from "@/components/form/select-field"

export function MultiSelectField<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  options,
  className,
}: {
  control: Control<TFieldValues>
  name: FieldPathByValue<TFieldValues, string[]>
  label: string
  placeholder?: string
  options: SelectFieldOption[] | undefined
  className?: string
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <MultiSelectControl
          id={field.name}
          value={field.value as string[]}
          onChange={field.onChange}
          onBlur={field.onBlur}
          fieldState={fieldState}
          label={label}
          placeholder={placeholder}
          options={options}
          className={className}
        />
      )}
    />
  )
}

function MultiSelectControl({
  id,
  value,
  onChange,
  onBlur,
  fieldState,
  label,
  placeholder,
  options,
  className,
}: {
  id: string
  value: string[]
  onChange: (value: string[]) => void
  onBlur: () => void
  fieldState: ControllerFieldState
  label: string
  placeholder?: string
  options: SelectFieldOption[] | undefined
  className?: string
}) {
  const anchor = useComboboxAnchor()
  return (
    <Field data-invalid={fieldState.invalid} className={className}>
      <FieldLabel htmlFor={id} className="text-xs">
        {label}
      </FieldLabel>
      <Combobox
        multiple
        items={(options ?? []).map((option) => option.name)}
        value={value}
        onValueChange={(next) => onChange(next as string[])}
      >
        <ComboboxChips ref={anchor}>
          <ComboboxValue>
            {(selected: string[]) => (
              <>
                {selected.map((item) => (
                  <ComboboxChip key={item}>{item}</ComboboxChip>
                ))}
                <ComboboxChipsInput
                  id={id}
                  placeholder={selected.length ? undefined : placeholder}
                  onBlur={onBlur}
                  aria-invalid={fieldState.invalid}
                />
              </>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>No matches found.</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
    </Field>
  )
}
