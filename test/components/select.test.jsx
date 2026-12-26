import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Select from '../../src/components/select.jsx';

afterEach(cleanup);

describe('Select', () => {
  it('renders its label and options and reports changes', () => {
    const onChange = vi.fn();
    render(
      <Select
        id="track"
        name="track"
        label="Track"
        options={['Spa', 'Monza']}
        value=""
        onChange={(event) => onChange(event.target.value)}
      />,
    );

    const select = screen.getByLabelText('Track');
    expect(select.value).toBe('');
    expect(screen.getByRole('option', { name: 'All Tracks' })).toBeTruthy();

    fireEvent.change(select, { target: { value: 'Monza' } });

    expect(onChange).toHaveBeenCalled();
    expect(onChange).toHaveBeenCalledWith('Monza');
  });
});
