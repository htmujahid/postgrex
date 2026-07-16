import {
  Controller,
  useFieldArray,
  type ArrayPath,
  type Control,
  type ControllerFieldState,
  type FieldArray,
  type FieldPathByValue,
  type FieldValues,
} from "react-hook-form"
import { PlusIcon, Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"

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
import { Field, FieldError, FieldLabel, FieldTitle } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"

export type SelectFieldOption = { name: string }

export type SelectFieldGroup = { label: string; options: SelectFieldOption[] }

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

export function TextareaField<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  rows,
  className,
}: {
  control: Control<TFieldValues>
  name: FieldPathByValue<TFieldValues, string>
  label: string
  placeholder?: string
  rows?: number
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
          <Textarea
            {...field}
            value={field.value as string}
            id={field.name}
            placeholder={placeholder}
            rows={rows}
            aria-invalid={fieldState.invalid}
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  )
}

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

export function SwitchField<TFieldValues extends FieldValues>({
  control,
  name,
  label,
}: {
  control: Control<TFieldValues>
  name: FieldPathByValue<TFieldValues, boolean>
  label: string
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field
          orientation="horizontal"
          data-invalid={fieldState.invalid}
          className="justify-between py-2"
        >
          <FieldLabel htmlFor={field.name} className="text-xs">
            {label}
          </FieldLabel>
          <Switch
            id={field.name}
            name={field.name}
            checked={field.value as boolean}
            onCheckedChange={field.onChange}
            onBlur={field.onBlur}
            aria-invalid={fieldState.invalid}
          />
        </Field>
      )}
    />
  )
}
