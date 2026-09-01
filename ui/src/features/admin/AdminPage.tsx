import { useQuery } from "@tanstack/react-query";
import { getHealth } from "../../lib/api-client";
import "./admin-page.css";

const POLL_INTERVAL_MS = 10_000;

export function AdminPage(): React.ReactElement {
  const { data, error, isLoading } = useQuery({
    queryKey: ["health"],
    queryFn: getHealth,
    refetchInterval: POLL_INTERVAL_MS,
  });

  return (
    <section>
      <h2>Admin</h2>

      {isLoading && <p>Checking service health…</p>}

      {error && (
        <p role="alert" style={{ color: "var(--danger)" }}>
          Could not reach the backend: {error.message}
        </p>
      )}

      {data && (
        <dl className="admin-health-card" aria-label="Service health">
          <div className="admin-health-card__row">
            <dt>Status</dt>
            <dd data-status={data.status}>{data.status}</dd>
          </div>
          <div className="admin-health-card__row">
            <dt>Uptime</dt>
            <dd>{data.uptime_seconds.toFixed(0)}s</dd>
          </div>
          <div className="admin-health-card__row">
            <dt>Version</dt>
            <dd>{data.version}</dd>
          </div>
        </dl>
      )}
    </section>
  );
}
