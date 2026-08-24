import type {
  CityOption,
} from '../types/location.types'

let cityCache:
  CityOption[]
  | null = null

function parseCsvLine(
  line: string,
) {
  const values: string[] = []

  let current = ''
  let quoted = false

  for (
    let index = 0;
    index < line.length;
    index += 1
  ) {
    const character =
      line[index]

    if (
      character === '"'
    ) {
      if (
        quoted
        && line[index + 1] === '"'
      ) {
        current += '"'
        index += 1
      } else {
        quoted = !quoted
      }

      continue
    }

    if (
      character === ','
      && !quoted
    ) {
      values.push(
        current.trim(),
      )

      current = ''
      continue
    }

    current += character
  }

  values.push(
    current.trim(),
  )

  return values
}

async function loadCities():
Promise<CityOption[]> {
  if (cityCache) {
    return cityCache
  }

  const response =
    await fetch(
      '/data/cities.csv',
    )

  if (!response.ok) {
    throw new Error(
      'Unable to load JOIN city registry.',
    )
  }

  const text =
    await response.text()

  const lines =
    text
      .split(/\r?\n/)
      .filter(Boolean)

  cityCache =
    lines
      .slice(1)
      .map(
        (line) => {
          const [
            cityName,
            stateAbbr,
            country,
          ] = parseCsvLine(
            line,
          )

          return {
            cityName,
            stateAbbr,
            country,
          }
        },
      )
      .filter(
        (city) =>
          Boolean(
            city.cityName
            && city.stateAbbr
            && city.country,
          ),
      )

  return cityCache
}

function normalize(
  value: string,
) {
  return value
    .trim()
    .toLowerCase()
}

export async function searchCities(
  input: string,
  limit = 8,
): Promise<CityOption[]> {
  const query =
    normalize(input)

  if (
    query.length < 1
  ) {
    return []
  }

  const cities =
    await loadCities()

  const prefixMatches:
    CityOption[] = []

  const secondaryMatches:
    CityOption[] = []

  for (
    const city of cities
  ) {
    const cityName =
      normalize(
        city.cityName,
      )

    const fullLabel =
      normalize(
        `${city.cityName}, ${city.stateAbbr}`,
      )

    if (
      cityName.startsWith(
        query,
      )
      || fullLabel.startsWith(
        query,
      )
    ) {
      prefixMatches.push(
        city,
      )
    } else if (
      cityName.includes(
        query,
      )
    ) {
      secondaryMatches.push(
        city,
      )
    }

    if (
      prefixMatches.length
      >= limit
    ) {
      break
    }
  }

  return [
    ...prefixMatches,
    ...secondaryMatches,
  ].slice(
    0,
    limit,
  )
}
