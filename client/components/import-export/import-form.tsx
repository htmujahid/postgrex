import { useEffect, useRef, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { UploadIcon } from "lucide-react"
import { toast } from "sonner"

import { importExportOptionsQuery, importTable } from "@/data/import-export"
import { ApiError } from "@/lib/api"
import { importTableSql } from "@/lib/sql/import-export"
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
import { Field, FieldGroup, FieldLabel, FieldTitle } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"

const ACCEPT: Record<CopyFieldsValues["format"], string> = {
  csv: ".csv,text/csv",
  text: ".tsv,.txt,text/plain,text/tab-separated-values",
  binary: "",
}

export function ImportForm() {
  const { data: options } = useQuery(importExportOptionsQuery)
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)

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
    mutationFn: ({ values, file }: { values: CopyFieldsValues; file: File }) =>
      importTable(values, file),
    onSuccess: ({ rowCount }, { values }) => {
      queryClient.invalidateQueries({ queryKey: ["tables"] })
      toast.success(
        `Imported ${rowCount.toLocaleString()} row${rowCount === 1 ? "" : "s"} into ${values.table}`,
      )
      setFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ""
    },
    onError: (error) => {
      toast.error("Import failed", {
        description:
          error instanceof ApiError ? (error.detail ?? error.message) : error.message,
      })
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = importTableSql(values)
  } catch {
    previewSql = "-- Select a table to import into"
  }

  function onSubmit(values: CopyFieldsValues) {
    if (!file) {
      toast.error("Choose a file to import first")
      return
    }
    mutation.mutate({ values, file })
  }

  return (
    <Card>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <CardHeader>
          <CardTitle className="text-base">Import table data</CardTitle>
          <CardDescription>
            Streams a file into the table with COPY … FROM STDIN — the same
            mechanism behind psql's <code>\copy</code>. Rows are inserted as
            they arrive; a bad row rolls back the whole import.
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
              <FieldLabel htmlFor="import-file" className="text-xs">
                File
              </FieldLabel>
              <Input
                ref={fileInputRef}
                id="import-file"
                type="file"
                accept={ACCEPT[format] || undefined}
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              />
            </Field>
            <Field>
              <FieldTitle className="text-xs">SQL</FieldTitle>
              <SqlPreview sql={previewSql} className="h-24" />
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={mutation.isPending || !file}>
            {mutation.isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <UploadIcon />
            )}
            Import
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
