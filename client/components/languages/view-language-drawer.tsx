import type { LanguageInfo } from "@/data/languages"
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

export function ViewLanguageDrawer({
  language,
  open,
  onOpenChange,
}: {
  language: LanguageInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View language</DrawerTitle>
          <DrawerDescription>
            Details of <strong>{language.name}</strong>
            {language.isSystem && " (system language)"}.
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <ReadOnlyField label="Name" value={language.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField label="Owner" value={language.owner} />
            <ReadOnlyField
              label="Trusted"
              value={language.trusted ? "yes" : "no"}
            />
            <ReadOnlyField
              label="Handler"
              value={language.handler ?? "—"}
            />
            <ReadOnlyField
              label="Inline handler"
              value={language.inlineHandler ?? "—"}
            />
            <ReadOnlyField
              label="Validator"
              value={language.validator ?? "—"}
            />
            <ReadOnlyField
              label="Comment"
              value={language.comment ?? "—"}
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
