import { lazy, Suspense } from "react"
import { Route, Routes } from "react-router"

import { SidebarLayout } from "@/components/layouts/sidebar-layout"
import { Toaster } from "@/components/ui/sonner"
import { Spinner } from "@/components/ui/spinner"

const ConnectPage = lazy(() => import("@/pages/connect"))
const NotFoundPage = lazy(() => import("@/pages/not-found"))
const DashboardPage = lazy(() => import("@/pages/(sidebar)/dashboard"))
const DatabasesPage = lazy(() => import("@/pages/(sidebar)/databases"))
const RolesPage = lazy(() => import("@/pages/(sidebar)/roles"))
const TablespacesPage = lazy(() => import("@/pages/(sidebar)/tablespaces"))
const ReplicationSlotsPage = lazy(
  () => import("@/pages/(sidebar)/replication-slots"),
)
const SchemasPage = lazy(() => import("@/pages/(sidebar)/schemas"))
const ExtensionsPage = lazy(() => import("@/pages/(sidebar)/extensions"))
const EventTriggersPage = lazy(() => import("@/pages/(sidebar)/event-triggers"))
const CastsPage = lazy(() => import("@/pages/(sidebar)/casts"))
const LanguagesPage = lazy(() => import("@/pages/(sidebar)/languages"))
const TransformsPage = lazy(() => import("@/pages/(sidebar)/transforms"))
const AccessMethodsPage = lazy(() => import("@/pages/(sidebar)/access-methods"))
const ForeignDataWrappersPage = lazy(
  () => import("@/pages/(sidebar)/foreign-data-wrappers"),
)
const ForeignServersPage = lazy(
  () => import("@/pages/(sidebar)/foreign-servers"),
)
const UserMappingsPage = lazy(() => import("@/pages/(sidebar)/user-mappings"))
const PublicationsPage = lazy(() => import("@/pages/(sidebar)/publications"))
const SubscriptionsPage = lazy(() => import("@/pages/(sidebar)/subscriptions"))
const TablesPage = lazy(() => import("@/pages/(sidebar)/tables"))
const ForeignTablesPage = lazy(() => import("@/pages/(sidebar)/foreign-tables"))
const ViewsPage = lazy(() => import("@/pages/(sidebar)/views"))
const MaterializedViewsPage = lazy(
  () => import("@/pages/(sidebar)/materialized-views"),
)
const IndexesPage = lazy(() => import("@/pages/(sidebar)/indexes"))
const SequencesPage = lazy(() => import("@/pages/(sidebar)/sequences"))
const FunctionsPage = lazy(() => import("@/pages/(sidebar)/functions"))
const ProceduresPage = lazy(() => import("@/pages/(sidebar)/procedures"))
const AggregatesPage = lazy(() => import("@/pages/(sidebar)/aggregates"))
const OperatorsPage = lazy(() => import("@/pages/(sidebar)/operators"))
const OperatorClassesPage = lazy(
  () => import("@/pages/(sidebar)/operator-classes"),
)
const OperatorFamiliesPage = lazy(
  () => import("@/pages/(sidebar)/operator-families"),
)
const TypesPage = lazy(() => import("@/pages/(sidebar)/types"))
const DomainsPage = lazy(() => import("@/pages/(sidebar)/domains"))
const CollationsPage = lazy(() => import("@/pages/(sidebar)/collations"))
const ConversionsPage = lazy(() => import("@/pages/(sidebar)/conversions"))
const TriggersPage = lazy(() => import("@/pages/(sidebar)/triggers"))
const RulesPage = lazy(() => import("@/pages/(sidebar)/rules"))
const PoliciesPage = lazy(() => import("@/pages/(sidebar)/policies"))
const StatisticsObjectsPage = lazy(
  () => import("@/pages/(sidebar)/statistics-objects"),
)
const TextSearchConfigurationsPage = lazy(
  () => import("@/pages/(sidebar)/text-search-configurations"),
)
const TextSearchDictionariesPage = lazy(
  () => import("@/pages/(sidebar)/text-search-dictionaries"),
)
const TextSearchParsersPage = lazy(
  () => import("@/pages/(sidebar)/text-search-parsers"),
)
const TextSearchTemplatesPage = lazy(
  () => import("@/pages/(sidebar)/text-search-templates"),
)
const TableEditorPage = lazy(() => import("@/pages/(sidebar)/table-editor"))
const QueryPage = lazy(() => import("@/pages/(sidebar)/query"))
const TerminalPage = lazy(() => import("@/pages/(sidebar)/terminal"))
const ImportExportPage = lazy(() => import("@/pages/(sidebar)/import-export"))
const ActivityPage = lazy(() => import("@/pages/(sidebar)/activity"))
const LocksPage = lazy(() => import("@/pages/(sidebar)/locks"))
const StatisticsPage = lazy(() => import("@/pages/(sidebar)/statistics"))
const ConfigurationPage = lazy(() => import("@/pages/(sidebar)/configuration"))
const ConnectionsPage = lazy(() => import("@/pages/(sidebar)/connections"))
const BackupsPage = lazy(() => import("@/pages/(sidebar)/backups"))
const LogsPage = lazy(() => import("@/pages/(sidebar)/logs"))

export function App() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-svh items-center justify-center">
          <Spinner />
        </div>
      }
    >
      <Routes>
        <Route path="/connect" element={<ConnectPage />} />
        <Route element={<SidebarLayout />}>
          <Route index element={<DashboardPage />} />
          {/* Cluster objects */}
          <Route path="databases" element={<DatabasesPage />} />
          <Route path="roles" element={<RolesPage />} />
          <Route path="tablespaces" element={<TablespacesPage />} />
          <Route path="replication-slots" element={<ReplicationSlotsPage />} />
          {/* Database objects */}
          <Route path="schemas" element={<SchemasPage />} />
          <Route path="extensions" element={<ExtensionsPage />} />
          <Route path="event-triggers" element={<EventTriggersPage />} />
          <Route path="casts" element={<CastsPage />} />
          <Route path="languages" element={<LanguagesPage />} />
          <Route path="transforms" element={<TransformsPage />} />
          <Route path="access-methods" element={<AccessMethodsPage />} />
          <Route
            path="foreign-data-wrappers"
            element={<ForeignDataWrappersPage />}
          />
          <Route path="foreign-servers" element={<ForeignServersPage />} />
          <Route path="user-mappings" element={<UserMappingsPage />} />
          <Route path="publications" element={<PublicationsPage />} />
          <Route path="subscriptions" element={<SubscriptionsPage />} />
          {/* Schema objects */}
          <Route path="tables" element={<TablesPage />} />
          <Route path="foreign-tables" element={<ForeignTablesPage />} />
          <Route path="views" element={<ViewsPage />} />
          <Route path="materialized-views" element={<MaterializedViewsPage />} />
          <Route path="indexes" element={<IndexesPage />} />
          <Route path="sequences" element={<SequencesPage />} />
          <Route path="functions" element={<FunctionsPage />} />
          <Route path="procedures" element={<ProceduresPage />} />
          <Route path="aggregates" element={<AggregatesPage />} />
          <Route path="operators" element={<OperatorsPage />} />
          <Route path="operator-classes" element={<OperatorClassesPage />} />
          <Route path="operator-families" element={<OperatorFamiliesPage />} />
          <Route path="types" element={<TypesPage />} />
          <Route path="domains" element={<DomainsPage />} />
          <Route path="collations" element={<CollationsPage />} />
          <Route path="conversions" element={<ConversionsPage />} />
          <Route path="triggers" element={<TriggersPage />} />
          <Route path="rules" element={<RulesPage />} />
          <Route path="policies" element={<PoliciesPage />} />
          <Route path="statistics-objects" element={<StatisticsObjectsPage />} />
          <Route
            path="text-search-configurations"
            element={<TextSearchConfigurationsPage />}
          />
          <Route
            path="text-search-dictionaries"
            element={<TextSearchDictionariesPage />}
          />
          <Route
            path="text-search-parsers"
            element={<TextSearchParsersPage />}
          />
          <Route
            path="text-search-templates"
            element={<TextSearchTemplatesPage />}
          />
          {/* Tools */}
          <Route path="table-editor" element={<TableEditorPage />} />
          <Route path="query" element={<QueryPage />} />
          <Route path="terminal" element={<TerminalPage />} />
          <Route path="import-export" element={<ImportExportPage />} />
          {/* Monitoring */}
          <Route path="activity" element={<ActivityPage />} />
          <Route path="locks" element={<LocksPage />} />
          <Route path="statistics" element={<StatisticsPage />} />
          {/* Administration */}
          <Route path="configuration" element={<ConfigurationPage />} />
          <Route path="connections" element={<ConnectionsPage />} />
          <Route path="backups" element={<BackupsPage />} />
          <Route path="logs" element={<LogsPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <Toaster />
    </Suspense>
  )
}

export default App
