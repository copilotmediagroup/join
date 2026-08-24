export type CityOption = {
  cityName: string
  stateAbbr: string
  country: string
}

export type UserLocation = {
  city: string
  state: string
  country: string
}

export function cityLabel(
  city: CityOption,
) {
  return `${city.cityName}, ${city.stateAbbr}`
}
