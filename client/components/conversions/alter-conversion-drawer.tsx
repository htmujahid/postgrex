import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon } from "lucide-react"
import { toast } from "sonner"

import {
  alterConversion,
  conversionOptionsQuery,
  type ConversionInfo,
} from "@/data/conversions"
import { ApiError } from "@/lib/api"
import {
  AlterConversionForm,
  type AlterConversionFormValues,
} from "@/components/conversions/alter-conversion-form"
import { toAlterConversionChanges } from "@/components/conversions/conversion-sql"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

export function AlterConversionDrawer({
  conversion,
  open,
  onOpenChange,
}: {
  conversion: ConversionInfo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...conversionOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: alterConversion,
    onSuccess: (statements) => {
      onOpenChange(false)
      if (!statements.length) {
        toast.info("No changes to apply")
        return
      }
      queryClient.invalidateQueries({ queryKey: ["conversions"] })
      toast.success(`Conversion ${conversion.name} altered`)
    },
    onError: (error) => {
      toast.error(`Could not alter conversion ${conversion.name}`, {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: AlterConversionFormValues) {
    mutation.mutate(toAlterConversionChanges(conversion, values))
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <AlterConversionForm
          className="flex min-h-0 flex-1 flex-col"
          conversion={conversion}
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Alter conversion</DrawerTitle>
              <DrawerDescription>
                Change the settings of{" "}
                <strong>
                  {conversion.schema}.{conversion.name}
                </strong>
                . The encodings and function are fixed at creation time.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-alterconversion.html"
                target="_blank"
                rel="noreferrer"
                aria-label="ALTER CONVERSION documentation"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "icon-sm" }),
                  "absolute top-3 right-3",
                )}
              >
                <ExternalLinkIcon />
              </a>
            </DrawerHeader>
          }
          footer={
            <DrawerFooter>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending && <Spinner data-icon="inline-start" />}
                Save changes
              </Button>
              <DrawerClose render={<Button variant="outline" />}>
                Cancel
              </DrawerClose>
            </DrawerFooter>
          }
        />
      </DrawerContent>
    </Drawer>
  )
}
