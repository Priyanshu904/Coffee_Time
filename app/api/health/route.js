export async function GET() {
  return Response.json({ status: 'ok', service: 'editwave-api', timestamp: new Date().toISOString() })
}
