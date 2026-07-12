import cookieParser from 'cookie-parser'
import express from 'express'

import {
  getConnection,
  seal,
  setConnectionCookie,
  unseal,
} from './server/session.ts'

// 1. seal/unseal round trip
const config = {
  host: 'localhost',
  port: 5433,
  database: 'appdb',
  user: 'postgres',
  password: 's3cret',
}
const token = seal(config)
const back = unseal(token)
console.log('roundtrip ok:', JSON.stringify(back) === JSON.stringify(config))
console.log('tampered token rejected:', unseal(token.slice(0, -2) + 'xx') === null)
console.log('garbage rejected:', unseal('not-a-token') === null)

// 2. cookie flow over real HTTP
const app = express()
app.use(cookieParser())
app.get('/set', (_req, res) => {
  setConnectionCookie(res, config)
  res.json({ ok: true })
})
app.get('/get', (req, res) => {
  const conn = getConnection(req)
  res.json(conn ? { ...conn, password: conn.password === 's3cret' ? 'MATCHES' : 'WRONG' } : null)
})
app.listen(3999, () => console.log('probe listening'))
