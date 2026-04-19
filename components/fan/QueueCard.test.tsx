import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueueCard } from './QueueCard';
import { axe, toHaveNoViolations } from 'jest-axe';
import { Stall } from '@/types';

expect.extend(toHaveNoViolations);

describe('QueueCard Component', () => {
  const mockStall: Stall = {
    id: 's1',
    name: 'Burger Joint',
    type: 'food',
    waitTimeMinutes: 15,
    isOpen: true,
    zoneId: 'North Stand',
    coordinates: { lat: 0, lng: 0 }
  };

  const mockOnRoute = jest.fn();

  test('renders stall name and wait time', () => {
    render(<QueueCard stall={mockStall} onRoute={mockOnRoute} />);
    expect(screen.getByText('Burger Joint')).toBeInTheDocument();
    expect(screen.getByText('15')).toBeInTheDocument();
  });

  test('calls onRoute when button is clicked', () => {
    render(<QueueCard stall={mockStall} onRoute={mockOnRoute} />);
    const button = screen.getByLabelText(/Get routing recommendation/i);
    fireEvent.click(button);
    expect(mockOnRoute).toHaveBeenCalledWith('s1');
  });

  test('shows Closed badge and disables button when stall is closed', () => {
    const closedStall = { ...mockStall, isOpen: false };
    render(<QueueCard stall={closedStall} onRoute={mockOnRoute} />);
    expect(screen.getByText(/Closed/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Get routing recommendation/i)).toBeDisabled();
  });

  test('should have no accessibility violations', async () => {
    const { container } = render(<QueueCard stall={mockStall} onRoute={mockOnRoute} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
