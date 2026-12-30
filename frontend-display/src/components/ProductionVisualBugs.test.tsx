import React from 'react';
import fs from 'fs';
import path from 'path';
import { render, screen, act } from '@testing-library/react';
import { AgendaDashboard } from './AgendaDashboard';
import VideoEmbed from './VideoEmbed';
import * as api from '../api';

jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, className, ...props }: any) => <div className={className} {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

jest.mock('lucide-react', () => ({
  Calendar: () => <div data-testid="icon-calendar" />,
  Clock: () => <div data-testid="icon-clock" />,
  MapPin: () => <div data-testid="icon-mappin" />,
  AlertCircle: () => <div data-testid="icon-alert" />,
  RefreshCw: () => <div data-testid="icon-refresh" />,
  Users: () => <div data-testid="icon-users" />,
  Pause: () => <div data-testid="icon-pause" />,
  Play: () => <div data-testid="icon-play" />,
}));

jest.mock('../api', () => ({
  fetchAgendaDisplayData: jest.fn(),
}));

jest.mock('../hooks/useClock', () => ({
  useClock: () => ({
    time: '11:00:00',
    dateStr: 'Rabu, 30 Desember 2026',
  }),
}));

jest.mock('./HourlyWeather', () => ({
  HourlyWeather: () => <div data-testid="hourly-weather">Mock Weather</div>,
}));

jest.mock('./AnnouncementTicker', () => ({
  AnnouncementTicker: () => <div data-testid="announcement-ticker">Mock Ticker</div>,
}));

describe('Production visual bug reproductions (signage.ppkasn.id)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (api.fetchAgendaDisplayData as jest.Mock).mockResolvedValue({
      agenda: [],
      cuti: [
        {
          id: 'c1',
          employeeName: 'Pegawai Contoh',
          dateRange: '28 Desember 2026 s.d. 04 Januari 2027',
          monthText: 'Desember 2026',
        },
      ],
      settings: {
        slidesUrl: null,
        lastSyncTime: null,
        lastSyncStatus: null,
      },
    });
  });

  test('Bug 1: Cuti Pegawai date badge must wrap within card width (no w-max overflow) and container must prevent horizontal overflow', async () => {
    await act(async () => {
      render(<AgendaDashboard />);
    });

    const dateText = await screen.findByText('28 Desember 2026 s.d. 04 Januari 2027');
    const badge = dateText.closest('span.font-label');
    expect(badge).not.toBeNull();
    expect(badge!.className).not.toContain('w-max');
    expect(badge!.className).toContain('max-w-full');

    const scrollContainer = badge!.closest('.scrollbar-none');
    expect(scrollContainer).not.toBeNull();
    expect(scrollContainer!.className).toContain('overflow-x-hidden');

    const indexCss = fs.readFileSync(path.resolve(__dirname, '../index.css'), 'utf8');
    expect(indexCss).toContain('.scrollbar-none');
  });

  test('Bug 2: VideoEmbed iframe must apply h-auto alongside w-full aspect-video so height={315} does not lock height', () => {
    render(<VideoEmbed />);
    const iframe = screen.getByTitle('Video Profil PPKASN Kemensetneg');
    expect(iframe).toHaveAttribute('width', '560');
    expect(iframe).toHaveAttribute('height', '315');
    expect(iframe.className).toContain('w-full');
    expect(iframe.className).toContain('h-auto');
    expect(iframe.className).toContain('aspect-video');
  });
});
