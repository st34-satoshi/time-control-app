import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

// 画面を離れたり取得条件が変わったりした後の応答は破棄する。
export function useFocusedLoad<T>(load: () => Promise<T>) {
  const [result, setResult] = useState<{ load: typeof load; data: T }>();
  const [refreshing, setRefreshing] = useState(false);
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);
  const refresh = () => setRevision(value => value + 1);

  useFocusEffect(useCallback(() => {
    let active = true;
    setRefreshing(true);
    setFailed(false);
    load().then(data => {
      if (active) setResult({ load, data });
    }).catch(error => {
      if (active) {
        console.error('Error loading report:', error);
        setFailed(true);
      }
    }).finally(() => {
      if (active) setRefreshing(false);
    });
    return () => { active = false; };
  }, [load, revision]));

  return { data: result?.load === load ? result.data : undefined, refreshing, failed, refresh };
}
