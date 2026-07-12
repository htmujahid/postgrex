import { Router } from 'express'
import accessMethods from './access-methods.ts'
import activity from './activity.ts'
import aggregates from './aggregates.ts'
import casts from './casts.ts'
import backups from './backups.ts'
import collations from './collations.ts'
import configuration from './configuration.ts'
import connection from './connection.ts'
import connections from './connections.ts'
import conversions from './conversions.ts'
import dashboard from './dashboard.ts'
import databases from './databases.ts'
import domains from './domains.ts'
import eventTriggers from './event-triggers.ts'
import extensions from './extensions.ts'
import foreignDataWrappers from './foreign-data-wrappers.ts'
import foreignServers from './foreign-servers.ts'
import foreignTables from './foreign-tables.ts'
import functions from './functions.ts'
import health from './health.ts'
import importExport from './import-export.ts'
import indexes from './indexes.ts'
import languages from './languages.ts'
import locks from './locks.ts'
import logs from './logs.ts'
import materializedViews from './materialized-views.ts'
import operatorClasses from './operator-classes.ts'
import operatorFamilies from './operator-families.ts'
import operators from './operators.ts'
import policies from './policies.ts'
import procedures from './procedures.ts'
import publications from './publications.ts'
import query from './query.ts'
import replicationSlots from './replication-slots.ts'
import roles from './roles.ts'
import rules from './rules.ts'
import schemas from './schemas.ts'
import sequences from './sequences.ts'
import statistics from './statistics.ts'
import statisticsObjects from './statistics-objects.ts'
import subscriptions from './subscriptions.ts'
import tables from './tables.ts'
import tablespaces from './tablespaces.ts'
import textSearchConfigurations from './text-search-configurations.ts'
import textSearchDictionaries from './text-search-dictionaries.ts'
import textSearchParsers from './text-search-parsers.ts'
import textSearchTemplates from './text-search-templates.ts'
import transforms from './transforms.ts'
import triggers from './triggers.ts'
import types from './types.ts'
import userMappings from './user-mappings.ts'
import views from './views.ts'

const api = Router()

api.use('/health', health)
api.use('/connection', connection)
api.use('/dashboard', dashboard)
api.use('/access-methods', accessMethods)
api.use('/activity', activity)
api.use('/aggregates', aggregates)
api.use('/backups', backups)
api.use('/casts', casts)
api.use('/collations', collations)
api.use('/configuration', configuration)
api.use('/connections', connections)
api.use('/conversions', conversions)
api.use('/databases', databases)
api.use('/domains', domains)
api.use('/event-triggers', eventTriggers)
api.use('/extensions', extensions)
api.use('/foreign-data-wrappers', foreignDataWrappers)
api.use('/foreign-servers', foreignServers)
api.use('/foreign-tables', foreignTables)
api.use('/functions', functions)
api.use('/import-export', importExport)
api.use('/indexes', indexes)
api.use('/languages', languages)
api.use('/locks', locks)
api.use('/logs', logs)
api.use('/materialized-views', materializedViews)
api.use('/operator-classes', operatorClasses)
api.use('/operator-families', operatorFamilies)
api.use('/operators', operators)
api.use('/policies', policies)
api.use('/procedures', procedures)
api.use('/publications', publications)
api.use('/query', query)
api.use('/replication-slots', replicationSlots)
api.use('/roles', roles)
api.use('/rules', rules)
api.use('/schemas', schemas)
api.use('/sequences', sequences)
api.use('/statistics', statistics)
api.use('/statistics-objects', statisticsObjects)
api.use('/subscriptions', subscriptions)
api.use('/tables', tables)
api.use('/tablespaces', tablespaces)
api.use('/text-search-configurations', textSearchConfigurations)
api.use('/text-search-dictionaries', textSearchDictionaries)
api.use('/text-search-parsers', textSearchParsers)
api.use('/text-search-templates', textSearchTemplates)
api.use('/transforms', transforms)
api.use('/triggers', triggers)
api.use('/types', types)
api.use('/user-mappings', userMappings)
api.use('/views', views)

api.use((req, res) => {
  res.status(404).json({ error: 'Not Found', path: req.originalUrl })
})

export default api
