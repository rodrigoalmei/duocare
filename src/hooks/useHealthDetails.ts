import { useCallback } from 'react';

import { repositories } from '@/repositories';
import type { ConnectedDevice } from '@/types';

import { useRepositoryQuery } from './useRepositoryQuery';

function hasSleepSource(device: ConnectedDevice | null) {
  return device?.status === 'connected' && device.dataSources?.includes('Sono') === true;
}

export function useHealthOverview() {
  const loader = useCallback(async () => {
    const [overview, device] = await Promise.all([repositories.healthDetails.getOverview(), repositories.devices.getConnectedDevice()]);
    return { ...overview, metrics: hasSleepSource(device) ? overview.metrics : overview.metrics.filter((item) => item.id !== 'sleep') };
  }, []);
  return useRepositoryQuery(loader);
}

export function useSleepDetail() {
  const loader = useCallback(async () => {
    const device = await repositories.devices.getConnectedDevice();
    return hasSleepSource(device) ? repositories.healthDetails.getSleepDetail() : null;
  }, []);
  return useRepositoryQuery(loader);
}

export function useStepsDetail() {
  const loader = useCallback(() => repositories.healthDetails.getStepsDetail(), []);
  return useRepositoryQuery(loader);
}

export function useHealthHistory() {
  const loader = useCallback(async () => {
    const [history, overview, device] = await Promise.all([
      repositories.healthDetails.listHistory(),
      repositories.healthDetails.getOverview(),
      repositories.devices.getConnectedDevice(),
    ]);
    return { history: hasSleepSource(device) ? history : history.filter((item) => item.label !== 'Sono'), weeklyActivity: overview.weeklyActivity };
  }, []);
  return useRepositoryQuery(loader);
}
