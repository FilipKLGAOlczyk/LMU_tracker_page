import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import Leaderboard from '../../src/components/leaderboard.jsx';

afterEach(cleanup);

describe('Leaderboard', () => {
  it('renders the column headings and ranks supplied players in order', () => {
    render(
      <Leaderboard
        filteredPlayers={[
          {
            id: 'one',
            name: 'Alex',
            track: 'Spa',
            class: 'Hypercar',
            car: 'Car A',
            avg_five: '1:28:000',
          },
          {
            id: 'two',
            name: 'Blair',
            track: 'Monza',
            class: 'GT3',
            car: 'Car B',
            avg_five: '1:29:000',
          },
        ]}
      />,
    );

    expect(screen.getByRole('columnheader', { name: 'Average Five Laps Time' })).toBeTruthy();
    const rows = screen.getAllByRole('row');
    expect(within(rows[1]).getByText('1')).toBeTruthy();
    expect(within(rows[1]).getByText('Alex')).toBeTruthy();
    expect(within(rows[2]).getByText('2')).toBeTruthy();
    expect(within(rows[2]).getByText('Blair')).toBeTruthy();
  });
});
