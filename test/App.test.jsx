import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App.jsx';

const { supabaseMock } = vi.hoisted(() => ({
  supabaseMock: {
    from: vi.fn(),
    channel: vi.fn(),
    removeChannel: vi.fn(),
  },
}));

vi.mock('../src/services/supabaseClient.js', () => ({
  supabase: supabaseMock,
}));

const players = [
  {
    id: 1,
    name: 'Alex',
    track: 'Spa',
    class: 'Hypercar',
    car: 'Car A',
    avg_five: '1:30:500',
  },
  {
    id: 2,
    name: 'Blair',
    track: 'Monza',
    class: 'GT3',
    car: 'Car B',
    avg_five: '1:29:000',
  },
];

let query;
let subscription;
let realtimeHandler;
let logSpy;

beforeEach(() => {
  query = {
    select: vi.fn().mockResolvedValue({ data: players, error: null }),
  };
  subscription = {};
  const channel = {
    on: vi.fn((event, filter, handler) => {
      realtimeHandler = handler;
      return channel;
    }),
    subscribe: vi.fn(() => subscription),
  };

  supabaseMock.from.mockReturnValue(query);
  supabaseMock.channel.mockReturnValue(channel);
  supabaseMock.removeChannel.mockReset();
  logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('App', () => {
  it('fetches players and displays them sorted by lap time', async () => {
    render(<App />);

    expect(await screen.findByText('Blair')).toBeTruthy();
    const rows = screen.getAllByRole('row');
    expect(within(rows[1]).getByText('Blair')).toBeTruthy();
    expect(within(rows[2]).getByText('Alex')).toBeTruthy();
    expect(supabaseMock.from).toHaveBeenCalledWith('leaderboard');
    expect(query.select).toHaveBeenCalledWith('*');
  });

  it('filters the leaderboard using the submitted filter values', async () => {
    render(<App />);
    await screen.findByText('Blair');

    fireEvent.change(screen.getByLabelText('Track'), { target: { value: 'Spa' } });
    fireEvent.click(screen.getByRole('button', { name: 'Filter' }));

    expect(screen.getByText('Alex')).toBeTruthy();
    expect(screen.queryByText('Blair')).toBeNull();
  });

  it('applies realtime inserts, only improved updates, and deletes', async () => {
    render(<App />);
    await screen.findByText('Blair');

    const inserted = {
      id: 3,
      name: 'Casey',
      track: 'Spa',
      class: 'Hypercar',
      car: 'Car C',
      avg_five: '1:28:000',
    };

    await act(async () => {
      realtimeHandler({ eventType: 'INSERT', new: inserted });
    });
    expect(screen.getByText('Casey')).toBeTruthy();

    await act(async () => {
      realtimeHandler({
        eventType: 'UPDATE',
        new: { ...players[0], avg_five: '1:31:000' },
      });
    });
    const alexRow = screen.getAllByRole('row').find((row) => within(row).queryByText('Alex'));
    expect(within(alexRow).getByText('1:30:500')).toBeTruthy();

    await act(async () => {
      realtimeHandler({
        eventType: 'UPDATE',
        new: { ...players[0], avg_five: '1:29:000' },
      });
    });
    const improvedAlexRow = screen.getAllByRole('row').find((row) => within(row).queryByText('Alex'));
    expect(within(improvedAlexRow).getByText('1:29:000')).toBeTruthy();

    await act(async () => {
      realtimeHandler({
        eventType: 'DELETE',
        old: { name: 'Casey', track: 'Spa', car: 'Car C' },
      });
    });
    expect(screen.queryByText('Casey')).toBeNull();
    expect(logSpy).toHaveBeenCalled();
  });

  it('removes its realtime subscription when unmounted', async () => {
    const { unmount } = render(<App />);
    await screen.findByText('Blair');

    unmount();

    expect(supabaseMock.removeChannel).toHaveBeenCalledWith(subscription);
  });
});
