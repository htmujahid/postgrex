import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createTransform, transformOptionsQuery } from "@/data/transforms"
import { ApiError } from "@/lib/api"
import {
  CreateTransformForm,
  type CreateTransformFormValues,
} from "@/components/transforms/create-transform-form"
import { toCreateTransformOptions } from "@/components/transforms/transform-sql"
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

export function CreateTransformDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...transformOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createTransform,
    onSuccess: (_, { type, language }) => {
      queryClient.invalidateQueries({ queryKey: ["transforms"] })
      setOpen(false)
      toast.success(`Transform for ${type} (${language}) created`)
    },
    onError: (error) => {
      toast.error("Could not create transform", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateTransformFormValues) {
    mutation.mutate(toCreateTransformOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create transform
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateTransformForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create transform</DrawerTitle>
              <DrawerDescription>
                Map a data type to a procedural language type. At least one of
                the FROM SQL and TO SQL functions is required.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createtransform.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE TRANSFORM documentation"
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
