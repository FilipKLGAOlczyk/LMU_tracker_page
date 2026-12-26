import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import Footer from '../../src/components/footer.jsx';

afterEach(cleanup);

describe('Footer', () => {
  it('shows external Discord and YouTube links and the copyright', () => {
    render(<Footer />);

    const discordImage = screen.getByAltText('Discord Icon');
    const youtubeImage = screen.getByAltText('YouTube Icon');

    expect(discordImage.closest('a').getAttribute('href')).toBe('https://discord.gg/XJRYwZSPs6');
    expect(youtubeImage.closest('a').getAttribute('href')).toBe('https://www.youtube.com/@Yoji720');
    expect(discordImage.closest('a').getAttribute('rel')).toBe('noopener noreferrer');
    expect(youtubeImage.closest('a').getAttribute('target')).toBe('_blank');
    expect(screen.getByText('© 2026 LMU Stats Page')).toBeTruthy();
  });
});
