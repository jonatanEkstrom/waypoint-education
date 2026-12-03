import { City, Country } from 'country-state-city'

const headers = { 'Cache-Control': 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800' }

export async function GET(_request: Request, { params }: { params: Promise<{ scope: string }> }) {
  const { scope } = await params
  if (scope === 'countries') {
    return Response.json(Country.getAllCountries().map(({ isoCode, name, flag }) => ({ isoCode, name, flag })), { headers })
  }

  if (!/^[A-Z]{2}$/.test(scope) || !Country.getCountryByCode(scope)) {
    return Response.json({ error: 'Unknown country' }, { status: 404 })
  }

  const cities = City.getCitiesOfCountry(scope) ?? []
  return Response.json([...new Set(cities.map(({ name }) => name))], { headers })
}
