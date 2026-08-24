import type {
  PlanStatusPoint,
} from '../admin.types'

type Props = {
  points: PlanStatusPoint[]
}

const statusClass = (
  status: string,
) => {
  switch (status) {
    case 'live':
    case 'published':
      return 'is-active'

    case 'completed':
      return 'is-completed'

    case 'cancelled':
      return 'is-cancelled'

    default:
      return 'is-other'
  }
}

export function PlanStatusChart({
  points,
}: Props) {
  const total =
    points.reduce(
      (
        sum,
        point,
      ) =>
        sum
        + Number(
          point.total,
        ),
      0,
    )

  if (total === 0) {
    return (
      <div className="admin-empty-chart">
        Plan activity will appear
        once plans are created.
      </div>
    )
  }

  return (
    <div className="status-overview">
      <div className="status-ring">
        <div className="status-ring-inner">
          <strong>
            {total.toLocaleString()}
          </strong>

          <span>
            Total
          </span>
        </div>
      </div>

      <div className="status-list">
        {points.map(
          (point) => {
            const count =
              Number(
                point.total,
              )

            const percent =
              (
                count
                / total
              ) * 100

            return (
              <div
                className="status-row"
                key={point.status}
              >
                <i
                  className={
                    statusClass(
                      point.status,
                    )
                  }
                />

                <span>
                  {point.status}
                </span>

                <strong>
                  {count}
                </strong>

                <em>
                  {percent.toFixed(1)}%
                </em>
              </div>
            )
          },
        )}
      </div>
    </div>
  )
}
