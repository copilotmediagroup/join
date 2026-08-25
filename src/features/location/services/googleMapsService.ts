import {
  importLibrary,
  setOptions,
} from '@googlemaps/js-api-loader'

export type PlanCoordinates = {
  latitude: number
  longitude: number
}

type GeocodePlanLocationInput = {
  venue: string | null
  address: string | null
  city: string
  state: string
  country: string
}

let configured = false

function configureGoogleMaps() {
  if (configured) {
    return
  }

  const apiKey =
    import.meta.env
      .VITE_GOOGLE_MAPS_API_KEY
      ?.trim()

  if (!apiKey) {
    throw new Error(
      'Google Maps API key is not configured.',
    )
  }

  setOptions({
    key: apiKey,
    v: 'weekly',
  })

  configured = true
}

export async function loadGoogleMapsLibrary(
  library:
    | 'maps'
    | 'marker'
    | 'places'
    | 'geocoding',
) {
  configureGoogleMaps()

  return importLibrary(library)
}

export async function geocodePlanLocation(
  input: GeocodePlanLocationInput,
): Promise<PlanCoordinates | null> {
  const primaryLocation =
    input.address?.trim()
    || input.venue?.trim()
    || ''

  if (!primaryLocation) {
    return null
  }

  try {
    configureGoogleMaps()

    const library =
      await importLibrary(
        'geocoding',
      ) as google.maps.GeocodingLibrary

    const geocoder =
      new library.Geocoder()

    const address =
      [
        primaryLocation,
        input.city.trim(),
        input.state.trim(),
        input.country.trim(),
      ]
        .filter(Boolean)
        .join(', ')

    const response =
      await geocoder.geocode({
        address,
      })

    const location =
      response.results?.[0]
        ?.geometry
        ?.location

    if (!location) {
      return null
    }

    const latitude =
      location.lat()

    const longitude =
      location.lng()

    if (
      !Number.isFinite(latitude)
      || !Number.isFinite(longitude)
    ) {
      return null
    }

    return {
      latitude,
      longitude,
    }
  } catch (error) {
    console.warn(
      'JOIN Google geocoding unavailable:',
      error,
    )

    /*
     * Google geocoding must never prevent
     * the user from creating a plan.
     */
    return null
  }
}


export async function geocodeCityCenter(
  city: string,
  state: string,
  country = 'US',
): Promise<PlanCoordinates | null> {
  try {
    configureGoogleMaps()

    const library =
      await importLibrary(
        'geocoding',
      ) as google.maps.GeocodingLibrary

    const geocoder =
      new library.Geocoder()

    const response =
      await geocoder.geocode({
        address: [
          city.trim(),
          state.trim(),
          country.trim(),
        ]
          .filter(Boolean)
          .join(', '),
      })

    const location =
      response.results?.[0]
        ?.geometry
        ?.location

    if (!location) {
      return null
    }

    const latitude =
      location.lat()

    const longitude =
      location.lng()

    if (
      !Number.isFinite(latitude)
      || !Number.isFinite(longitude)
    ) {
      return null
    }

    return {
      latitude,
      longitude,
    }
  } catch (error) {
    console.warn(
      'JOIN city map geocoding unavailable:',
      error,
    )

    return null
  }
}
