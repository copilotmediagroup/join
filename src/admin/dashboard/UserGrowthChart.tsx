import type {
  UserGrowthPoint,
} from '../admin.types'

type Props = {
  points: UserGrowthPoint[]
}

export function UserGrowthChart({
  points,
}: Props) {
  if (points.length === 0) {
    return (
      <div className="admin-empty-chart">
        User growth will appear as
        members join JOIN.
      </div>
    )
  }

  const values =
    points.map(
      (point) =>
        Number(
          point.cumulative_users,
        ),
    )

  const max =
    Math.max(
      ...values,
      1,
    )

  const min =
    Math.min(
      ...values,
      0,
    )

  const range =
    Math.max(
      max - min,
      1,
    )

  const coords =
    values.map(
      (value, index) => {
        const x =
          points.length === 1
            ? 50
            : (
                index
                / (
                  points.length - 1
                )
              ) * 100

        const y =
          90
          - (
              (
                value - min
              )
              / range
            ) * 70

        return `${x},${y}`
      },
    )

  const areaPoints = [
    '0,100',
    ...coords,
    '100,100',
  ].join(' ')

  const linePoints =
    coords.join(' ')

  const last =
    points[
      points.length - 1
    ]

  return (
    <div className="growth-chart">
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        role="img"
        aria-label="User growth chart"
      >
        <defs>
          <linearGradient
            id="growthFill"
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop
              offset="0%"
              stopColor="#7b3ff2"
              stopOpacity=".35"
            />

            <stop
              offset="100%"
              stopColor="#7b3ff2"
              stopOpacity="0"
            />
          </linearGradient>
        </defs>

        <polygon
          points={areaPoints}
          fill="url(#growthFill)"
        />

        <polyline
          points={linePoints}
          fill="none"
          stroke="#824cff"
          strokeWidth="1.1"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div className="growth-endpoint">
        <strong>
          {Number(
            last.cumulative_users,
          ).toLocaleString()}
        </strong>

        <span>
          {new Date(
            last.day,
          ).toLocaleDateString(
            undefined,
            {
              month: 'short',
              day: 'numeric',
            },
          )}
        </span>
      </div>
    </div>
  )
}
