import type { TextSearchParserInfo } from "@/data/text-search-parsers"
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

export function ViewTextSearchParserDrawer({
  parser,
  open,
  onOpenChange,
}: {
  parser: TextSearchParserInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <DrawerHeader>
          <DrawerTitle>View text search parser</DrawerTitle>
          <DrawerDescription>
            Details of{" "}
            <strong>
              {parser.schema}.{parser.name}
            </strong>
            .
          </DrawerDescription>
        </DrawerHeader>
        <FieldGroup className="min-h-0 flex-1 gap-4 overflow-y-auto p-4">
          <ReadOnlyField label="Name" value={parser.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField label="Schema" value={parser.schema} />
            <ReadOnlyField label="Start function" value={parser.start} />
            <ReadOnlyField label="Gettoken function" value={parser.gettoken} />
            <ReadOnlyField label="End function" value={parser.end} />
            <ReadOnlyField label="Lextypes function" value={parser.lextypes} />
            <ReadOnlyField
              label="Headline function"
              value={parser.headline ?? "—"}
            />
            <ReadOnlyField label="Comment" value={parser.comment ?? "—"} />
          </div>
        </FieldGroup>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
