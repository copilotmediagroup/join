import {
  Check,
  LocateFixed,
  MapPin,
  Search,
  X,
} from 'lucide-react'

import {
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  searchCities,
} from '../services/cityRegistry'

import type {
  CityOption,
} from '../types/location.types'

type Props = {
  city: string
  state: string
  saving?: boolean
  onSelect: (
    city: CityOption,
  ) => Promise<unknown> | void
}

export function CityPicker({
  city,
  state,
  saving = false,
  onSelect,
}: Props) {
  const [
    open,
    setOpen,
  ] = useState(false)

  const [
    query,
    setQuery,
  ] = useState('')

  const [
    results,
    setResults,
  ] =
    useState<CityOption[]>(
      [],
    )

  const [
    searching,
    setSearching,
  ] = useState(false)

  const wrapperRef =
    useRef<HTMLDivElement>(
      null,
    )

  useEffect(() => {
    const handleOutsideClick =
      (
        event: MouseEvent,
      ) => {
        if (
          wrapperRef.current
          && !wrapperRef.current
            .contains(
              event.target as Node,
            )
        ) {
          setOpen(false)
        }
      }

    document.addEventListener(
      'mousedown',
      handleOutsideClick,
    )

    return () =>
      document.removeEventListener(
        'mousedown',
        handleOutsideClick,
      )
  }, [])

  useEffect(() => {
    let cancelled = false

    if (!open) {
      return
    }

    if (
      query.trim().length
      < 1
    ) {
      setResults([])
      setSearching(false)

      return
    }

    setSearching(true)

    const timer =
      window.setTimeout(
        () => {
          void searchCities(
            query,
          ).then(
            (matches) => {
              if (cancelled) {
                return
              }

              setResults(
                matches,
              )

              setSearching(false)
            },
          )
        },
        90,
      )

    return () => {
      cancelled = true
      window.clearTimeout(
        timer,
      )
    }
  }, [
    open,
    query,
  ])

  const selectCity =
    async (
      option: CityOption,
    ) => {
      await onSelect(
        option,
      )

      setQuery('')
      setResults([])
      setOpen(false)
    }

  return (
    <div
      className="city-picker"
      ref={wrapperRef}
    >
      <button
        type="button"
        className="location-button"
        onClick={() => {
          setOpen(
            (value) => !value,
          )

          setQuery('')
        }}
        aria-expanded={open}
      >
        <MapPin size={15} />

        <span>
          {city}, {state}
        </span>
      </button>

      {open && (
        <div className="city-picker-panel">
          <div className="city-picker-heading">
            <div>
              <strong>
                Choose your city
              </strong>

              <span>
                Join what's happening
                around you.
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                setOpen(false)
              }
              aria-label="Close city picker"
            >
              <X size={16} />
            </button>
          </div>

          <div className="city-picker-search">
            <Search size={16} />

            <input
              autoFocus
              value={query}
              onChange={(event) =>
                setQuery(
                  event.target.value,
                )
              }
              placeholder="Start typing a city…"
              autoComplete="off"
            />
          </div>

          <div className="city-current">
            <LocateFixed size={14} />

            <span>
              Current timeline
            </span>

            <strong>
              {city}, {state}
            </strong>
          </div>

          <div className="city-results">
            {query.length === 0 && (
              <div className="city-picker-hint">
                Type a city name to
                search JOIN communities.
              </div>
            )}

            {searching && (
              <div className="city-picker-hint">
                Finding cities…
              </div>
            )}

            {!searching
              && query.length > 0
              && results.length === 0 && (
                <div className="city-picker-hint">
                  No matching city found.
                </div>
              )}

            {results.map(
              (option) => {
                const selected =
                  option.cityName
                    === city
                  && option.stateAbbr
                    === state

                return (
                  <button
                    type="button"
                    className="city-result"
                    key={`${option.cityName}-${option.stateAbbr}-${option.country}`}
                    disabled={saving}
                    onClick={() =>
                      void selectCity(
                        option,
                      )
                    }
                  >
                    <div className="city-result-pin">
                      <MapPin
                        size={15}
                      />
                    </div>

                    <div>
                      <strong>
                        {option.cityName}
                      </strong>

                      <span>
                        {option.stateAbbr}
                        {' · '}
                        {option.country}
                      </span>
                    </div>

                    {selected && (
                      <Check
                        className="city-selected-check"
                        size={15}
                      />
                    )}
                  </button>
                )
              },
            )}
          </div>

          <div className="city-picker-footer">
            Your city controls your
            local JOIN timeline.
          </div>
        </div>
      )}
    </div>
  )
}
