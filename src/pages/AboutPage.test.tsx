// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, test, vi } from 'vitest';
import { AboutPage } from './AboutPage';

vi.mock('../context/AuthContext', () => ({ useAuth: () => ({ user: null }) }));
afterEach(cleanup);

test('renders the about content with a single page heading and links back to explore', () => {
  render(<MemoryRouter initialEntries={['/about']}><AboutPage /></MemoryRouter>);
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  expect(screen.getByText('Three steps from search to confirmed')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Explore businesses' }).getAttribute('href')).toBe('/');
  // The footer's About link points at this page.
  expect(screen.getByRole('link', { name: 'About' }).getAttribute('href')).toBe('/about');
});
