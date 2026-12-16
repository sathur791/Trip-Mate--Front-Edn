import { useCallback, useEffect, useState } from 'react';
import api, { message } from '../services/api';

/**
 * Fetches JSON from `url` and exposes `{ data, error, setData, reload }`.
 */
export default function useLoad(url) {
  const [state, setState] = useState({});
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    let live = true;
    setState({});
    api.get(url)
      .then((r) => live && setState({ data: r.data }))
      .catch((e) => live && setState({ error: message(e) }));
    return () => { live = false; };
  }, [url, tick]);

  return { ...state, setData: (data) => setState({ data }), reload };
}
