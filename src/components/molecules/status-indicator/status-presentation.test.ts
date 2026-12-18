import { i18n } from '@lingui/core';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Status } from '../../../entities/core/status/model';
import { statusPresentation } from './status-presentation';

const baseStatus = {
  versions: [],
  isDatabaseConnected: true,
  onlineWorkerCount: 1,
  isRedisConnected: true,
} satisfies Status;

describe('Unit: statusPresentation', { tags: ['unit'] }, () => {
  beforeAll(() => {
    i18n.load('en', {});
    i18n.activate('en');
  });

  it('returns danger when the database is disconnected', () => {
    const result = statusPresentation({
      ...baseStatus,
      isDatabaseConnected: false,
    });

    expect(result).toStrictEqual({
      tone: 'danger',
      text: 'System Status: Service Unavailable',
    });
  });

  it('returns warning when there are no online workers', () => {
    const result = statusPresentation({ ...baseStatus, onlineWorkerCount: 0 });

    expect(result).toStrictEqual({
      tone: 'warning',
      text: 'System Status: Degraded Performance',
    });
  });

  it('returns warning when redis is explicitly disconnected', () => {
    const result = statusPresentation({
      ...baseStatus,
      isRedisConnected: false,
    });

    expect(result).toStrictEqual({
      tone: 'warning',
      text: 'System Status: Degraded Performance',
    });
  });

  it('returns success when the database is connected, workers are online, and redis is connected', () => {
    const result = statusPresentation(baseStatus);

    expect(result).toStrictEqual({
      tone: 'success',
      text: 'System Status: Services Operational',
    });
  });

  it('returns success when redis is not configured for the deployment (null, not false)', () => {
    const result = statusPresentation({
      ...baseStatus,
      isRedisConnected: null,
    });

    expect(result.tone).toStrictEqual('success');
  });
});
