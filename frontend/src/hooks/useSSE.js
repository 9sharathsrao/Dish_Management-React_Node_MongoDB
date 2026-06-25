import { useEffect, useRef } from 'react';

const API_BASE = 'http://localhost:3001';

export function useSSE(onDishUpdate) {
  const esRef = useRef(null);

  useEffect(() => {
    const es = new EventSource(`${API_BASE}/api/events`);
    esRef.current = es;

    es.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data.type === 'dish_updated' && onDishUpdate) {
          onDishUpdate(data.dish);
        }
      } catch (err) {
        console.warn('SSE parse error:', err);
      }
    };

    es.onerror = () => {
      console.warn('SSE connection lost, will retry...');
    };

    return () => {
      es.close();
    };
  }, []);
}
