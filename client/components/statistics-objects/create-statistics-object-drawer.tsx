import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLinkIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import {
  createStatisticsObject,
  statisticsObjectOptionsQuery,
} from "@/data/statistics-objects"
import { ApiError } from "@/lib/api"
import {
  CreateStatisticsObjectForm,
  type CreateStatisticsObjectFormValues,
} from "@/components/statistics-objects/create-statistics-object-form"
import { toCreateStatisticsObjectOptions } from "@/components/statistics-objects/statistics-object-sql"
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

export function CreateStatisticsObjectDrawer() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { data: options } = useQuery({
    ...statisticsObjectOptionsQuery,
    enabled: open,
  })

  const mutation = useMutation({
    mutationFn: createStatisticsObject,
    onSuccess: (_, { name }) => {
      queryClient.invalidateQueries({ queryKey: ["statistics-objects"] })
      setOpen(false)
      toast.success(`Statistics object ${name} created`)
    },
    onError: (error) => {
      toast.error("Could not create statistics object", {
        description: error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  function onSubmit(values: CreateStatisticsObjectFormValues) {
    mutation.mutate(toCreateStatisticsObjectOptions(values))
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button size="sm" />}>
        <PlusIcon />
        Create statistics
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:40rem]">
        <CreateStatisticsObjectForm
          className="flex min-h-0 flex-1 flex-col"
          options={options}
          onSubmit={onSubmit}
          header={
            <DrawerHeader className="relative">
              <DrawerTitle>Create statistics object</DrawerTitle>
              <DrawerDescription>
                Collect extended statistics across columns of a table. Run
                ANALYZE afterwards to populate them.
              </DrawerDescription>
              <a
                href="https://www.postgresql.org/docs/current/sql-createstatistics.html"
                target="_blank"
                rel="noreferrer"
                aria-label="CREATE STATISTICS documentation"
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
