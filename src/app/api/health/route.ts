/** Liveness probe for Docker / Coolify health checks. Does not touch the database. */
export const dynamic = 'force-dynamic'

export function GET() {
  return Response.json({ status: 'ok', timestamp: new Date().toISOString() })
}
