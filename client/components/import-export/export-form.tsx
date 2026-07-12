import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery } from "@tanstack/react-query"
import { DownloadIcon } from "lucide-react"
import { toast } from "sonner"

import { exportTable, importExportOptionsQuery } from "@/data/import-export"
import { ApiError } from "@/lib/api"
import { exportTableSql } from "@/lib/sql/import-export"
import {
  CopyOptionsFields,
  copyFieldsDefaults,
  copyFieldsSchema,
  defaultsForFormat,
  type CopyFieldsValues,
} from "@/components/import-export/copy-fields"
import { SqlPreview } from "@/components/query/sql-preview"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function ExportForm() {
  const { data: options } = useQuery(importExportOptionsQuery)

  const form = useForm<CopyFieldsValues>({
    resolver: zodResolver(copyFieldsSchema),
    defaultValues: copyFieldsDefaults,
  })

  const format = form.watch("format")
  useEffect(() => {
    const defaults = defaultsForFormat(format)
    form.setValue("delimiter", defaults.delimiter)
    form.setValue("nullString", defaults.nullString)
  }, [format])

  const mutation = useMutation({
    mutationFn: exportTable,
    onSuccess: ({ blob, filename }) => {
      downloadBlob(blob, filename)
      toast.success(`Exported ${filename}`)
    },
    onError: (error) => {
      toast.error("Export failed", {
        description:
          error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = exportTableSql(values)
  } catch {
    previewSql = "-- Select a table to export"
  }

  return (
    <Card>
      <form onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
        <CardHeader>
          <CardTitle className="text-base">Export table data</CardTitle>
          <CardDescription>
            Streams the table out with COPY … TO STDOUT — the same mechanism
            behind psql's <code>\copy</code> — and downloads the result.
          </CardDescription>
        </CardHeader>
        <CardContent className="py-4">
          <FieldGroup className="gap-4">
            <CopyOptionsFields
              control={form.control}
              format={format}
              options={options}
            />
            <Field>
              <FieldTitle className="text-xs">SQL</FieldTitle>
              <SqlPreview sql={previewSql} className="h-24" />
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <DownloadIcon />
            )}
            Export
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
