// Consistent online backup of the SQLite database (safe while the app is running).
//   node scripts/backup.cjs
// Env: DATA_DIR (default ./data), DATABASE_PATH, BACKUP_DIR (default <DATA_DIR>/backups), BACKUP_KEEP (default 14)
const { DatabaseSync } = require('node:sqlite')
const fs = require('fs'), path = require('path')

const dataDir = process.env.DATA_DIR || path.join(process.cwd(), 'data')
const dbPath = process.env.DATABASE_PATH || path.join(dataDir, 'dideban.db')
const outDir = process.env.BACKUP_DIR || path.join(dataDir, 'backups')
const keep = Math.max(1, Number(process.env.BACKUP_KEEP) || 14)

if (!fs.existsSync(dbPath)) { console.error('database not found:', dbPath); process.exit(1) }
fs.mkdirSync(outDir, { recursive: true })
const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19)
const target = path.join(outDir, `dideban-${stamp}.db`)

const db = new DatabaseSync(dbPath)
db.exec(`VACUUM INTO '${target.replace(/'/g, "''")}'`) // consistent snapshot, no locking of writers for long
db.close()

// verify the copy really opens and has data before pruning anything
const check = new DatabaseSync(target, { readOnly: true })
const ok = check.prepare('PRAGMA integrity_check').get().integrity_check === 'ok'
const users = check.prepare('SELECT COUNT(*) AS n FROM users').get().n
check.close()
if (!ok) { fs.rmSync(target, { force: true }); console.error('backup failed integrity check'); process.exit(1) }

const old = fs.readdirSync(outDir).filter((f) => /^dideban-.*\.db$/.test(f)).sort().reverse().slice(keep)
for (const f of old) fs.rmSync(path.join(outDir, f), { force: true })
console.log(`backup ok: ${target} (${users} users, kept ${Math.min(keep, fs.readdirSync(outDir).length)} backups)`)
