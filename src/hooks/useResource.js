import { useCallback, useEffect, useState } from "react";

export function useResource(loader, dependencies = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try { setData(await loader()); }
    catch (err) { setError(err?.response?.data?.message || err?.message || "Unable to load data."); }
    finally { setLoading(false); }
  // Loader identity is controlled by the caller's dependency list.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);
  useEffect(() => { reload(); }, [reload]);
  return { data, setData, loading, error, reload };
}
