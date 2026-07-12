import { PageHeader } from "@/components/layouts/page-header"
import { ConfigurationStats } from "@/components/configuration/configuration-stats"
import { ConfigurationTable } from "@/components/configuration/configuration-table"

export default function ConfigurationPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Configuration"
        description="Server settings from pg_settings."
      />
      <ConfigurationStats />
      <ConfigurationTable />
    </div>
  )
}
