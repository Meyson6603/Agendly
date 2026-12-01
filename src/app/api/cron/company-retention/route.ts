import { anonymizeExpiredCompanies } from "@/services/company-retention.service";

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (!cronSecret) {
    return Response.json({ error: "CRON_SECRET não está configurado." }, { status: 503 });
  }

  if (request.headers.get("authorization") !== `Bearer ${cronSecret}`) {
    return Response.json({ error: "Não autorizado." }, { status: 401 });
  }

  const result = await anonymizeExpiredCompanies();
  return Response.json(result);
}
