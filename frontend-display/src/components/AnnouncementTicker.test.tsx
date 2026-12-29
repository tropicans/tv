import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { AnnouncementTicker } from "./AnnouncementTicker";
import { useTickerData } from "../hooks/useTickerData";

// Mock the hook
jest.mock("../hooks/useTickerData");
const mockUseTickerData = useTickerData as jest.Mock;

// Mock Lucide React icons
jest.mock("lucide-react", () => ({
  AlertTriangle: () => <div data-testid="icon-alert-triangle" />,
  CarFront: () => <div data-testid="icon-car-front" />,
  Newspaper: () => <div data-testid="icon-newspaper" />,
  TrendingUp: () => <div data-testid="icon-trending-up" />,
  Megaphone: () => <div data-testid="icon-megaphone" />,
  ShieldAlert: () => <div data-testid="icon-shield-alert" />,
  Pause: () => <div data-testid="icon-pause" />,
  Play: () => <div data-testid="icon-play" />,
}));

describe("AnnouncementTicker Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders loading state correctly", () => {
    mockUseTickerData.mockReturnValue({
      tickerData: null,
      loading: true,
      error: null,
      refetch: jest.fn(),
    });

    render(<AnnouncementTicker />);
    expect(screen.getByText("Memuat informasi terkini...")).toBeInTheDocument();
  });

  it("renders error fallback state when fetch fails and no stale data is present", () => {
    mockUseTickerData.mockReturnValue({
      tickerData: null,
      loading: false,
      error: new Error("Network Error"),
      refetch: jest.fn(),
    });

    render(<AnnouncementTicker />);
    expect(screen.getByText("Gagal memuat informasi terkini.")).toBeInTheDocument();
  });

  it("renders empty state when there are no items to display", () => {
    mockUseTickerData.mockReturnValue({
      tickerData: {
        announcements: "",
        bmkg: "",
        bmkgAlert: false,
        traffic: "",
        news: "",
        finance: "",
      },
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<AnnouncementTicker />);
    expect(screen.getByText("Tidak ada informasi saat ini.")).toBeInTheDocument();
  });

  it("renders ticker items and normal status online when data is loaded without alert", () => {
    mockUseTickerData.mockReturnValue({
      tickerData: {
        announcements: "Meeting internal jam 2 siang.",
        bmkg: "Info Cuaca BMKG",
        bmkgAlert: false,
        traffic: "Tol Dalam Kota Lancar",
        news: "Pemerintah resmikan jembatan baru",
        finance: "Kurs Rupiah stabil",
      },
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<AnnouncementTicker />);

    // Assert badges and their text
    expect(screen.getByText("INFO INTERNAL")).toBeInTheDocument();
    expect(screen.getByText("Meeting internal jam 2 siang.")).toBeInTheDocument();

    expect(screen.getByText("GEMPA TERKINI")).toBeInTheDocument();
    expect(screen.getByText("Info Cuaca BMKG")).toBeInTheDocument();

    expect(screen.getByText("LALU LINTAS")).toBeInTheDocument();
    expect(screen.getByText("Tol Dalam Kota Lancar")).toBeInTheDocument();

    expect(screen.getByText("BERITA TERKINI")).toBeInTheDocument();
    expect(screen.getByText("Pemerintah resmikan jembatan baru")).toBeInTheDocument();

    expect(screen.getByText("INFO PASAR")).toBeInTheDocument();
    expect(screen.getByText("Kurs Rupiah stabil")).toBeInTheDocument();

    // System online status should display
    expect(screen.getByText("System Online")).toBeInTheDocument();
    expect(screen.queryByText("ALERT ACTIVE")).not.toBeInTheDocument();
  });

  it("applies special styling and displays ALERT ACTIVE status when bmkgAlert is true", () => {
    mockUseTickerData.mockReturnValue({
      tickerData: {
        announcements: "",
        bmkg: "GEMPA BUMI 6.2 SR MENTAWAI",
        bmkgAlert: true,
        traffic: "",
        news: "",
        finance: "",
      },
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<AnnouncementTicker />);

    // Assert alert icon and alert status are shown
    expect(screen.getByTestId("icon-shield-alert")).toBeInTheDocument();
    expect(screen.getByText("ALERT ACTIVE")).toBeInTheDocument();
    expect(screen.queryByText("System Online")).not.toBeInTheDocument();

    // GEMPA TERKINI badge should have high-contrast white/red-700 alert styling without endless pulse
    const gempaBadge = screen.getByText("GEMPA TERKINI");
    expect(gempaBadge.className).toContain("bg-white text-red-700 font-extrabold");

    // Pause control toggles marquee playback state
    const pauseBtn = screen.getByRole("button", { name: "Jeda teks berjalan" });
    expect(pauseBtn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(pauseBtn);
    expect(screen.getByRole("button", { name: "Lanjutkan teks berjalan" })).toHaveAttribute("aria-pressed", "true");
  });

  it("renders stale data fallback when error occurs but stale data is still present", () => {
    mockUseTickerData.mockReturnValue({
      tickerData: {
        announcements: "Stale internal info",
        bmkg: "",
        bmkgAlert: false,
        traffic: "",
        news: "",
        finance: "",
      },
      loading: false,
      error: new Error("Polling failed"),
      refetch: jest.fn(),
    });

    render(<AnnouncementTicker />);

    // Ticker items should still render
    expect(screen.getByText("INFO INTERNAL")).toBeInTheDocument();
    expect(screen.getByText("Stale internal info")).toBeInTheDocument();
    expect(screen.queryByText("Gagal memuat informasi terkini.")).not.toBeInTheDocument();
  });
});
