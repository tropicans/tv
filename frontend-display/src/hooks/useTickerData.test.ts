import { renderHook, act } from "@testing-library/react";
import { useTickerData } from "./useTickerData";
import { fetchTickerData } from "../api";

// Mock the API fetch function
jest.mock("../api", () => ({
  fetchTickerData: jest.fn(),
}));

const mockFetch = fetchTickerData as jest.MockedFunction<typeof fetchTickerData>;

describe("useTickerData hook", () => {
  const dummyTickerData = {
    announcements: "Info internal penting",
    bmkg: "Info gempa bumi",
    bmkgAlert: false,
    traffic: "Lalu lintas padat merayap",
    news: "Berita hari ini",
    finance: "IHSG melemah",
  };

  const updatedTickerData = {
    ...dummyTickerData,
    announcements: "Info internal terupdate",
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("should fetch ticker data on mount, manage loading state, and update tickerData", async () => {
    mockFetch.mockResolvedValueOnce(dummyTickerData);

    const { result } = renderHook(() => useTickerData());

    // Initially loading should be true, tickerData null
    expect(result.current.loading).toBe(true);
    expect(result.current.tickerData).toBeNull();
    expect(result.current.error).toBeNull();

    // Resolve initial fetch
    await act(async () => {
      jest.advanceTimersByTime(0);
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.tickerData).toEqual(dummyTickerData);
    expect(result.current.error).toBeNull();
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("should poll ticker data every 60 seconds", async () => {
    mockFetch.mockResolvedValueOnce(dummyTickerData);
    
    const { result } = renderHook(() => useTickerData());
    
    // Resolve initial fetch
    await act(async () => {
      jest.advanceTimersByTime(0);
    });
    
    expect(mockFetch).toHaveBeenCalledTimes(1);
    
    // Setup next poll response
    mockFetch.mockResolvedValueOnce(updatedTickerData);
    
    // Advance timers by 60 seconds
    await act(async () => {
      jest.advanceTimersByTime(60000);
    });
    
    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(result.current.tickerData).toEqual(updatedTickerData);
    expect(result.current.loading).toBe(false); // background fetching should not set loading to true
  });

  it("should preserve stale data (stale data fallback) when fetch fails", async () => {
    mockFetch.mockResolvedValueOnce(dummyTickerData);
    
    const { result } = renderHook(() => useTickerData());
    
    // Resolve initial fetch
    await act(async () => {
      jest.advanceTimersByTime(0);
    });
    
    expect(result.current.tickerData).toEqual(dummyTickerData);
    expect(result.current.error).toBeNull();
    
    // Mock error response for next poll
    const mockError = new Error("Network Error");
    mockFetch.mockRejectedValueOnce(mockError);
    
    // Advance timers by 60 seconds
    await act(async () => {
      jest.advanceTimersByTime(60000);
    });
    
    // Should have called fetch second time
    expect(mockFetch).toHaveBeenCalledTimes(2);
    
    // TickerData should remain as the last successful fetch (stale data fallback)
    expect(result.current.tickerData).toEqual(dummyTickerData);
    expect(result.current.error).toEqual(mockError);
  });

  it("should fetch new data when refetch is called manually", async () => {
    mockFetch.mockResolvedValueOnce(dummyTickerData);
    
    const { result } = renderHook(() => useTickerData());
    
    // Resolve initial fetch
    await act(async () => {
      jest.advanceTimersByTime(0);
    });
    
    expect(mockFetch).toHaveBeenCalledTimes(1);
    
    // Mock resolved value for manual refetch
    mockFetch.mockResolvedValueOnce(updatedTickerData);
    
    await act(async () => {
      await result.current.refetch();
    });
    
    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(result.current.tickerData).toEqual(updatedTickerData);
  });

  it("should clean up interval on unmount", async () => {
    mockFetch.mockResolvedValue(dummyTickerData);
    
    const { unmount } = renderHook(() => useTickerData());
    
    await act(async () => {
      jest.advanceTimersByTime(0);
    });
    
    expect(mockFetch).toHaveBeenCalledTimes(1);
    
    unmount();
    
    // Advance time again, mockFetch should not be called anymore
    await act(async () => {
      jest.advanceTimersByTime(60000);
    });
    
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });
});
