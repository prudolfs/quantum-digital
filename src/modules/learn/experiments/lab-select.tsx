import { useId } from 'react'
import { useHydrated } from '@tanstack/react-router'
import { Field, FieldLabel } from '@/components/ui/field'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export function LabSelect<Value extends string>({
  label,
  value,
  items,
  disabled = false,
  onChange,
}: {
  label: string
  value: Value
  items: { value: Value; label: string }[]
  disabled?: boolean
  onChange: (value: Value) => void
}) {
  const id = useId()
  const hydrated = useHydrated()
  const selectedLabel = items.find((item) => item.value === value)?.label

  return (
    <Field data-disabled={!hydrated || disabled}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select
        items={items}
        value={value}
        disabled={!hydrated || disabled}
        onValueChange={(next) => {
          if (next != null) onChange(next)
        }}
      >
        <SelectTrigger id={id} size="sm">
          <SelectValue>{selectedLabel}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {items.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  )
}
