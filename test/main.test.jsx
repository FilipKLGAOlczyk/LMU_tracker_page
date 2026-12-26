import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { createRootMock, renderMock, appMock } = vi.hoisted(() => ({
  createRootMock: vi.fn(),
  renderMock: vi.fn(),
  appMock: () => null,
}));

vi.mock('react-dom/client', () => ({
  createRoot: createRootMock,
}));

vi.mock('../src/App.jsx', () => ({
  default: appMock,
}));

beforeEach(() => {
  document.body.innerHTML = '<div id="root"></div>';
  createRootMock.mockReturnValue({ render: renderMock });
  createRootMock.mockClear();
  renderMock.mockClear();
});

afterEach(() => {
  document.body.innerHTML = '';
});

describe('main entry point', () => {
  it('mounts the App component into the root element', async () => {
    await import('../src/main.jsx');

    expect(createRootMock).toHaveBeenCalledWith(document.getElementById('root'));
    expect(renderMock).toHaveBeenCalledOnce();
    expect(renderMock.mock.calls[0][0].type).toBe(appMock);
  });
});
