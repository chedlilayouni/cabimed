import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/axios';

// =============================================================
//  Hook personnalisé : charge des données depuis l'API
//  const { data, loading, error, refetch, setData } = useFetch('/medecins');
// =============================================================
const useFetch = (url) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(url);
      setData(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [url]);

  // useEffect relance le chargement à chaque fois que l'URL change
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData, setData };
};

export default useFetch;
