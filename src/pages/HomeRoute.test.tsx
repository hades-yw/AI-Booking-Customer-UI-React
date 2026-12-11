// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { HomeRoute } from './HomeRoute';

const mocks = vi.hoisted(() => ({ features: { loaded: true, features: { flags: {} as Record<string, boolean>, settings: {} as Record<string, string | null> } } }));

vi.mock('../context/FeaturesContext', () => ({
  useFeatures: () => ({ ...mocks.features, isEnabled: (f: string) => mocks.features.features.flags[f] ?? true }),
}));
vi.mock('./LandingPage', () => ({ LandingPage: () => <div>Landing</div> }));
vi.mock('./NotFoundPage', () => ({ NotFoundPage: () => <div>Not found</div> }));

beforeEach(() => { mocks.features = { loaded: true, features: { flags: {}, settings: {} } }; });
afterEach(cleanup);

function show() {
  return render(<MemoryRouter initialEntries={['/']}><Routes>
    <Route path="/" element={<HomeRoute />} />
    <Route path="/merchants/:id" element={<div>Merchant page</div>} />
  </Routes></MemoryRouter>);
}

test('shows the landing page by default', () => {
  show();
  expect(screen.getByText('Landing')).toBeTruthy();
});

test('renders nothing until the flags have loaded', () => {
  mocks.features.loaded = false;
  const { container } = show();
  expect(container.textContent).toBe('');
});

test('redirects to the default merchant when the landing page is off', () => {
  mocks.features.features = { flags: { landing_page: false }, settings: { default_merchant_slug: 'frame-fern-photography' } };
  show();
  expect(screen.getByText('Merchant page')).toBeTruthy();
});

test('shows not-found when the landing page is off and no default merchant is reachable', () => {
  mocks.features.features = { flags: { landing_page: false }, settings: { default_merchant_slug: null } };
  show();
  expect(screen.getByText('Not found')).toBeTruthy();
});
