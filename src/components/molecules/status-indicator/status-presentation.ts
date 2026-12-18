import { t } from '@lingui/core/macro';
import type { Status } from '../../../entities/core/status/model';
import type { StatusTone } from './status-indicator';

interface StatusPresentation {
  tone: StatusTone;
  text: string;
}

const statusPresentation = ({
  isDatabaseConnected,
  isRedisConnected,
  onlineWorkerCount,
}: Status): StatusPresentation => {
  if (!isDatabaseConnected) {
    return {
      tone: 'danger',
      text: t({
        id: 'status.danger',
        message: 'System Status: Service Unavailable',
      }),
    };
  }

  if (onlineWorkerCount === 0 || isRedisConnected === false) {
    return {
      tone: 'warning',
      text: t({
        id: 'status.warning',
        message: 'System Status: Degraded Performance',
      }),
    };
  }

  return {
    tone: 'success',
    text: t({
      id: 'status.success',
      message: 'System Status: Services Operational',
    }),
  };
};

export { statusPresentation };
