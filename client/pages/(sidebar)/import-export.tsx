import { PageHeader } from "@/components/layouts/page-header"
import { ExportForm } from "@/components/import-export/export-form"
import { ImportForm } from "@/components/import-export/import-form"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function ImportExportPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Import / Export"
        description="Move data in and out of a table using COPY, the same way psql's \copy does."
      />
      <Tabs defaultValue="export" className="w-full">
        <TabsList className="w-full">
          <TabsTrigger value="export" className="flex-1">
            Export
          </TabsTrigger>
          <TabsTrigger value="import" className="flex-1">
            Import
          </TabsTrigger>
        </TabsList>
        <TabsContent value="export">
          <ExportForm />
        </TabsContent>
        <TabsContent value="import">
          <ImportForm />
        </TabsContent>
      </Tabs>
    </div>
  )
}
