import { searchEntries } from '@/lib/catalog/server';
import { searchCatalog } from '@/lib/catalog/search';
import { journeys } from '@/lib/journeys';
import { journeySearchEntries } from '@/lib/journeys/model';
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get('q')?.trim().slice(0, 120) ?? '';
  if (query.length < 2) return Response.json([]);
  return Response.json(
    searchCatalog([...(await searchEntries()), ...journeySearchEntries(journeys)], query),
  );
}
