import { render, screen } from '@testing-library/react';
import React from 'react';

import App from './App';

let MockObserverInstance: any;

beforeEach(() => {
  MockObserverInstance = {
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
  };
  global.ResizeObserver = jest
    .fn()
    .mockImplementation(() => MockObserverInstance);
});

test('renders learn react link', () => {
  render(<App />);
  const linkElement = screen.getByText(/2020 Western Alliance Inc./i);
  expect(linkElement).toBeInTheDocument();
});
