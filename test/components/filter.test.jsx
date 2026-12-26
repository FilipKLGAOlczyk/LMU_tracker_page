import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Filter from '../../src/components/filter.jsx';

afterEach(cleanup);

describe('Filter', () => {
  it('submits selected values and displays distinct non-empty player options', () => {
    const onFilterChange = vi.fn();
    const players = [
      { track: 'Spa', class: 'Hypercar', car: 'Car A' },
      { track: 'Spa', class: 'GT3', car: 'Car B' },
      { track: '', class: 'GT3', car: 'Car B' },
    ];

    render(<Filter players={players} onFilterChange={onFilterChange} />);

    expect(screen.getAllByRole('option', { name: 'Spa' })).toHaveLength(1);
    expect(screen.getAllByRole('option', { name: 'GT3' })).toHaveLength(1);
    expect(screen.getAllByRole('option', { name: 'Car B' })).toHaveLength(1);

    fireEvent.change(screen.getByLabelText('Track'), { target: { value: 'Spa' } });
    fireEvent.change(screen.getByLabelText('Class'), { target: { value: 'Hypercar' } });
    fireEvent.click(screen.getByRole('button', { name: 'Filter' }));

    expect(onFilterChange).toHaveBeenCalledWith({
      track: 'Spa',
      class: 'Hypercar',
      car: '',
    });
  });
});
