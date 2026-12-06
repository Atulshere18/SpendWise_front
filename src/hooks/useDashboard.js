
import { useCallback, useEffect, useState } from "react";
import { dashboardService } from "../services/dashboardService";

export function useDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await dashboardService.getDashboard();
      setDashboard(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Trigger the asynchronous initial dashboard request on mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDashboard();
  }, [fetchDashboard]);

  return {
    dashboard,
    loading,
    error,
    refreshDashboard: fetchDashboard,
  };
}
