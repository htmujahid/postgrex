export const listSequences = `
SELECT s.schemaname AS schema,
       s.sequencename AS name,
       s.sequenceowner AS owner,
       s.data_type::text AS "dataType",
       s.start_value::text AS "startValue",
       s.min_value::text AS "minValue",
       s.max_value::text AS "maxValue",
       s.increment_by::text AS "incrementBy",
       s.cycle,
       s.cache_size::text AS "cacheSize",
       s.last_value::text AS "lastValue"
  FROM pg_sequences s
 WHERE s.schemaname = $1
 ORDER BY s.sequencename
`
