import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { describe, expect, it } from 'vitest';
import { useLang } from './use-lang';

const renderUseLang = (path: string) => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path='/next/:lang/*' element={children} />
      </Routes>
    </MemoryRouter>
  );

  return renderHook(
    () => ({
      ...useLang(),
      location: useLocation(),
    }),
    { wrapper },
  );
};

describe('Unit: useLang', { tags: ['unit'] }, () => {
  it('reads a valid lang segment from the URL', () => {
    const { result } = renderUseLang('/next/ko-KR/login');

    expect(result.current.lang).toStrictEqual('ko-KR');
  });

  it('falls back to en-US for an unrecognised lang segment', () => {
    const { result } = renderUseLang('/next/xx/login');

    expect(result.current.lang).toStrictEqual('en-US');
  });

  it('swaps only the lang segment on setLang, keeping the rest of the path', () => {
    const { result } = renderUseLang('/next/en-US/login');

    act(() => result.current.setLang('ko-KR'));

    expect(result.current.lang).toStrictEqual('ko-KR');
    expect(result.current.location.pathname).toStrictEqual('/next/ko-KR/login');
  });
});
