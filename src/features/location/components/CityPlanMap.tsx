import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import {
  useNavigate,
} from 'react-router-dom'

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
  const navigate =
    useNavigate()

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

  const [
    selectedPlan,
    setSelectedPlan,
  ] = useState<TimelinePlan | null>(
    null,
  )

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

    setSelectedPlan(null)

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

              const marker =
                new AdvancedMarkerElement({
                  map,
                  position,
                  title:
                    plan.title,
                  gmpClickable: true,
                })

              marker.addListener(
                'click',
                () => {
                  setSelectedPlan(plan)
                },
              )

              return marker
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

  const selectedStartsAt =
    selectedPlan
      ? new Date(
          selectedPlan.starts_at,
        )
      : null

  const selectedDate =
    selectedStartsAt
      ? selectedStartsAt.toLocaleDateString(
          undefined,
          {
            month: 'short',
            day: 'numeric',
          },
        )
      : ''

  const selectedTime =
    selectedStartsAt
      ? selectedStartsAt.toLocaleTimeString(
          undefined,
          {
            hour: 'numeric',
            minute: '2-digit',
          },
        )
      : ''

  const selectedPrice =
    selectedPlan
      ? Number(
          selectedPlan.price_cents
          ?? 0,
        )
      : 0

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

      {selectedPlan ? (
        <article
          className="city-map-plan-preview"
          role="button"
          tabIndex={0}
          onClick={() =>
            navigate(
              `/plans/${selectedPlan.id}`,
            )
          }
          onKeyDown={(event) => {
            if (
              event.key === 'Enter'
              || event.key === ' '
            ) {
              event.preventDefault()

              navigate(
                `/plans/${selectedPlan.id}`,
              )
            }
          }}
        >
          {selectedPlan.cover_image_url ? (
            <div className="city-map-plan-preview-image">
              <img
                src={selectedPlan.cover_image_url}
                alt=""
              />
            </div>
          ) : null}

          <div className="city-map-plan-preview-body">
            <div className="city-map-plan-preview-topline">
              <span>
                {selectedDate}
                {selectedTime
                  ? ` · ${selectedTime}`
                  : ''}
              </span>

              <button
                type="button"
                className="city-map-plan-preview-close"
                aria-label="Close plan preview"
                onClick={(event) => {
                  event.stopPropagation()
                  setSelectedPlan(null)
                }}
              >
                ×
              </button>
            </div>

            <strong className="city-map-plan-preview-title">
              {selectedPlan.title}
            </strong>

            <span className="city-map-plan-preview-location">
              {selectedPlan.venue_name
                || `${selectedPlan.city}, ${selectedPlan.state}`}
            </span>

            <div className="city-map-plan-preview-meta">
              <span>
                {selectedPlan.max_attendees
                  ? `${selectedPlan.joined_count} / ${selectedPlan.max_attendees} joined`
                  : `${selectedPlan.joined_count} joined`}
              </span>

              <span>
                {selectedPrice > 0
                  ? `${(
                      selectedPrice
                      / 100
                    ).toFixed(
                      selectedPrice % 100 === 0
                        ? 0
                        : 2,
                    )}`
                  : 'Free'}
              </span>
            </div>
          </div>
        </article>
      ) : null}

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
