import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import {
  geocodeCityCenter,
  loadGoogleMapsLibrary,
} from '../services/googleMapsService'

import type {
  TimelinePlan,
} from '../../plans/plan.types'

type Props = {
  city: string
  state: string
  plans: TimelinePlan[]
}

type MappablePlan = TimelinePlan & {
  latitude: number
  longitude: number
}

export function CityPlanMap({
  city,
  state,
  plans,
}: Props) {
  const mapNodeRef =
    useRef<HTMLDivElement | null>(
      null,
    )

  const mapRef =
    useRef<google.maps.Map | null>(
      null,
    )

  const markersRef =
    useRef<
      google.maps.marker.AdvancedMarkerElement[]
    >([])

  const [
    loadError,
    setLoadError,
  ] = useState(false)

  const mappablePlans =
    useMemo(
      () =>
        plans.filter(
          (
            plan,
          ): plan is MappablePlan =>
            typeof plan.latitude === 'number'
            && typeof plan.longitude === 'number',
        ),
      [
        plans,
      ],
    )

  useEffect(() => {
    let cancelled = false

    async function renderMap() {
      if (
        !mapNodeRef.current
      ) {
        return
      }

      try {
        const [
          mapsLibrary,
          markerLibrary,
        ] =
          await Promise.all([
            loadGoogleMapsLibrary(
              'maps',
            ),
            loadGoogleMapsLibrary(
              'marker',
            ),
          ])

        if (
          cancelled
          || !mapNodeRef.current
        ) {
          return
        }

        const {
          Map,
        } =
          mapsLibrary as google.maps.MapsLibrary

        const {
          AdvancedMarkerElement,
        } =
          markerLibrary as google.maps.MarkerLibrary

        markersRef.current.forEach(
          marker => {
            marker.map = null
          },
        )

        markersRef.current = []

        const firstPlan =
          mappablePlans[0]

        const cityCoordinates =
          firstPlan
            ? null
            : await geocodeCityCenter(
                city,
                state,
              )

        if (cancelled) {
          return
        }

        const center =
          firstPlan
            ? {
                lat:
                  firstPlan.latitude,
                lng:
                  firstPlan.longitude,
              }
            : cityCoordinates
              ? {
                  lat:
                    cityCoordinates.latitude,
                  lng:
                    cityCoordinates.longitude,
                }
              : {
                  lat: 39.8283,
                  lng: -98.5795,
                }

        const map =
          new Map(
            mapNodeRef.current,
            {
              center,
              zoom:
                firstPlan
                  ? 13
                  : 11,
              mapId:
                'DEMO_MAP_ID',
              disableDefaultUI: true,
              clickableIcons: false,
              gestureHandling:
                'cooperative',
              backgroundColor:
                '#080b10',
            },
          )

        mapRef.current = map

        if (
          mappablePlans.length === 0
        ) {
          setLoadError(false)
          return
        }

        const bounds =
          new google.maps.LatLngBounds()

        const markers =
          mappablePlans.map(
            plan => {
              const position = {
                lat:
                  plan.latitude,
                lng:
                  plan.longitude,
              }

              bounds.extend(
                position,
              )

              return new AdvancedMarkerElement({
                map,
                position,
                title:
                  plan.title,
              })
            },
          )

        markersRef.current =
          markers

        if (
          mappablePlans.length > 1
        ) {
          map.fitBounds(
            bounds,
            34,
          )
        }

        setLoadError(false)
      } catch (error) {
        console.warn(
          'JOIN live map unavailable:',
          error,
        )

        if (!cancelled) {
          setLoadError(true)
        }
      }
    }

    void renderMap()

    return () => {
      cancelled = true

      markersRef.current.forEach(
        marker => {
          marker.map = null
        },
      )

      markersRef.current = []
      mapRef.current = null
    }
  }, [
    city,
    state,
    mappablePlans,
  ])

  if (loadError) {
    return (
      <div className="city-rail-map city-rail-map-fallback">
        <span>
          Map temporarily unavailable
        </span>
      </div>
    )
  }

  return (
    <div className="city-rail-map city-rail-map-live">
      <div
        ref={mapNodeRef}
        className="city-rail-map-canvas"
        aria-label={`${city} live plan map`}
      />

      <div className="city-rail-map-status">
        {mappablePlans.length === 0
          ? 'No mapped plans yet'
          : `${mappablePlans.length} mapped ${
              mappablePlans.length === 1
                ? 'plan'
                : 'plans'
            }`}
      </div>
    </div>
  )
}
