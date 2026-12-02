import { json } from "@/lib/api"
import { publicUser, readSession } from "@/lib/auth"
import { getDb, type DbUser } from "@/lib/db"
import { permissionsOf } from "@/lib/permissions"

export const runtime = "nodejs"

// Always 200: "not signed in" is a normal state for the browser bootstrap, not an error.
export async function GET(req: Request) {
  const session = readSession(req)
  const user = session
    ? (getDb().prepare("SELECT * FROM users WHERE id = ?").get(session.payload.sub) as DbUser | undefined)
    : undefined
  if (!user || user.token_version !== (session?.payload.tv ?? 0)) return json({ user: null, permissions: [] })
  return json({ user: publicUser(user), permissions: permissionsOf(user.role) })
}
