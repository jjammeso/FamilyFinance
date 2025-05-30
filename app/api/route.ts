import '@/lib/cron'

export async function GET() {
      return Response.json({"message":"the cron job started"});
}