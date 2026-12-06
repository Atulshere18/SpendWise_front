import { useCallback, useEffect, useState } from "react";

export function useResource(loader) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await loader());
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Unable to load data.");
    } finally {
      setLoading(false);
    }
  }, [loader]);

  useEffect(() => {
    // Load the requested resource when its loader changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reload();
  }, [reload]);

  return { data, setData, loading, error, reload };
}
