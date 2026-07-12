import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { conversionOptionsQuery, createConversion } from "@/data/conversions"
import { ApiError } from "@/lib/api"
import {
  CreateConversionForm,
  type CreateConversionFormValues,
} from "@/components/conversions/create-conversion-form"
import { toCreateConversionOptions } from "@/components/conversions/conversion-sql"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

export function CreateConversionDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...conversionOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createConversion,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["conversions"] })
      setOpen(false)
      toast.success(`Conversion ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create conversion", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateConversionFormValues) {
    mutation.mutate(toCreateConversionOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create conversion
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateConversionForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create conversion</DrawerTitle>
              <DrawerDescription>
                Define an encoding conversion backed by an existing conversion
                function.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createconversion.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE CONVERSION documentation"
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
                Create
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
