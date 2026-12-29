import "dotenv/config";

interface TickerData {
  announcements: string;
  bmkg: string;
  bmkgAlert: boolean; // Flag to indicate if there's a strong earthquake (> 5.0 magnitude)
  traffic: string;
  news: string;
  finance: string;
}

let cachedData: TickerData | null = null;
let lastCacheTime = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes cache

// Helper helper to extract tag content from XML/RSS
const getXmlTag = (xml: string, tag: string): string => {
  const match = xml.match(new RegExp(`<${tag}>([\\s\\S]*?)<\/${tag}>`));
  return match ? match[1].replace(/<!\[CDATA\[|\]\]>/g, "").trim() : "";
};

// Helper to extract multiple items from RSS
const parseRssFeed = (xml: string, limit = 3): string[] => {
  const items: string[] = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;
  
  while ((match = itemRegex.exec(xml)) !== null && items.length < limit) {
    const itemContent = match[1];
    let title = getXmlTag(itemContent, "title");
    if (title) {
      // Decode basic HTML entities
      title = title
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#039;/g, "'");
      items.push(title);
    }
  }
  return items;
};

// 1. Fetch BMKG Earthquake
async function fetchBMKGGempa(): Promise<{ text: string; alert: boolean }> {
  try {
    const response = await fetch("https://data.bmkg.go.id/DataMKG/TEWS/autogempa.xml");
    if (!response.ok) throw new Error("BMKG status not OK");
    const xml = await response.text();
    
    const tanggal = getXmlTag(xml, "Tanggal");
    const jam = getXmlTag(xml, "Jam");
    const mag = getXmlTag(xml, "Magnitude");
    const kedalaman = getXmlTag(xml, "Kedalaman");
    const wilayah = getXmlTag(xml, "Wilayah");
    const potensi = getXmlTag(xml, "Potensi");

    if (!mag || !wilayah) {
      throw new Error("Invalid BMKG XML structure");
    }

    const text = `GEMPA BUMI TERKINI: Mag ${mag}, ${tanggal} ${jam}. Lokasi: ${wilayah}, Kedalaman ${kedalaman}. ${potensi}.`;
    const magnitudeNum = parseFloat(mag);
    const alert = !isNaN(magnitudeNum) && magnitudeNum >= 5.0; // Alert if magnitude >= 5.0

    return { text, alert };
  } catch (err) {
    console.error("[Ticker Service] Failed to fetch BMKG:", err);
    return {
      text: "",
      alert: false
    };
  }
}

// 2. Fetch News RSS (Antara News / CNN Indonesia)
async function fetchNewsRSS(): Promise<string> {
  try {
    // Using Antara News RSS (Terkini)
    const response = await fetch("https://www.antaranews.com/rss/terkini.xml");
    if (!response.ok) throw new Error("News RSS status not OK");
    const xml = await response.text();
    const headlines = parseRssFeed(xml, 3);

    if (headlines.length === 0) throw new Error("No headlines found");
    return headlines.join("  •  ");
  } catch (err) {
    console.error("[Ticker Service] Failed to fetch News RSS:", err);
    return "";
  }
}

// 3. Fetch Google Sheets CSV for Internal Announcements
async function fetchInternalAnnouncements(): Promise<string> {
  const csvUrl = process.env.TICKER_SHEETS_URL;
  if (!csvUrl) {
    // Tidak ada URL Google Sheets yang dikonfigurasi — skip
    return "";
  }

  try {
    const response = await fetch(csvUrl);
    if (!response.ok) throw new Error("Failed to fetch Google Sheets CSV");
    const csvText = await response.text();
    
    const rows = csvText.split("\n")
      .map(row => row.replace(/['"]+/g, "").trim())
      .filter(row => row.length > 0 && row.toLowerCase() !== "pengumuman" && row.toLowerCase() !== "header");

    if (rows.length === 0) return "";
    return rows.join("  •  ");
  } catch (err) {
    console.error("[Ticker Service] Failed to fetch Google Sheets announcements:", err);
    return "";
  }
}

// 4. Fetch Kurs USD/IDR, IHSG, and Antam gold equivalent (omit any feed that fails)
async function fetchFinanceData(): Promise<string> {
  let idrRate: number | null = null;
  const parts: string[] = [];

  // 1. Fetch USD/IDR exchange rate
  try {
    const response = await fetch("https://api.exchangerate-api.com/v4/latest/USD");
    if (response.ok) {
      const data = await response.json();
      const rate = data.rates?.IDR;
      if (typeof rate === "number" && Number.isFinite(rate) && rate > 0) {
        idrRate = rate;
        const formattedRate = new Intl.NumberFormat("id-ID", {
          style: "currency",
          currency: "IDR",
          maximumFractionDigits: 0
        }).format(idrRate).replace(/\s/g, " ");
        parts.push(`USD/IDR: ${formattedRate}`);
      }
    }
  } catch (err) {
    console.error("[Ticker Service] Failed to fetch Kurs USD:", err);
  }

  // 2. Fetch IHSG from Yahoo Finance
  try {
    const response = await fetch("https://query1.finance.yahoo.com/v8/finance/chart/^JKSE");
    if (response.ok) {
      const data = await response.json();
      const result = data.chart?.result?.[0];
      if (result) {
        const currentIhsg = result.meta?.regularMarketPrice;
        const prevClose = result.meta?.chartPreviousClose;
        if (typeof currentIhsg === "number" && typeof prevClose === "number" && prevClose > 0) {
          const change = currentIhsg - prevClose;
          const pctChange = ((change / prevClose) * 100).toFixed(2);
          const trendSign = change >= 0 ? "+" : "";
          const formattedIhsg = currentIhsg.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
          parts.push(`IHSG: ${formattedIhsg} (${trendSign}${pctChange}%)`);
        }
      }
    }
  } catch (err) {
    console.error("[Ticker Service] Failed to fetch IHSG from Yahoo:", err);
  }

  // 3. Fetch Gold spot price (GC=F) only when live USD/IDR rate is also available
  if (idrRate !== null) {
    try {
      const response = await fetch("https://query1.finance.yahoo.com/v8/finance/chart/GC=F");
      if (response.ok) {
        const data = await response.json();
        const result = data.chart?.result?.[0];
        if (result) {
          const goldPriceUsd = result.meta?.regularMarketPrice;
          if (typeof goldPriceUsd === "number" && Number.isFinite(goldPriceUsd) && goldPriceUsd > 0) {
            // 1 troy ounce = 31.1034768 grams
            const goldPricePerGramUsd = goldPriceUsd / 31.1034768;
            // Apply 9% estimated Antam premium (manufacturing, import, tax, margins)
            const goldPricePerGramIdr = Math.round(goldPricePerGramUsd * idrRate * 1.09);

            const formattedGold = new Intl.NumberFormat("id-ID", {
              style: "currency",
              currency: "IDR",
              maximumFractionDigits: 0
            }).format(goldPricePerGramIdr).replace(/\s/g, " ");
            parts.push(`Emas Antam (est.): ${formattedGold}/gr`);
          }
        }
      }
    } catch (err) {
      console.error("[Ticker Service] Failed to fetch Gold price from Yahoo:", err);
    }
  }

  return parts.join("  |  ");
}

// 5. Generate or Fetch Traffic Data
async function fetchTrafficData(): Promise<string> {
  const tomtomKey = process.env.TOMTOM_API_KEY;
  if (tomtomKey) {
    try {
      const lat = -6.19491; // Bundaran HI
      const lon = 106.82305;
      const response = await fetch(
        `https://api.tomtom.com/traffic/services/4/flowSegmentData/absolute/10/json?key=${tomtomKey}&point=${lat},${lon}`
      );
      if (response.ok) {
        const data = await response.json();
        const flow = data.flowSegmentData;
        const currentSpeed = flow.currentSpeed;
        const freeFlowSpeed = flow.freeFlowSpeed;
        
        let status = "Ramai Lancar";
        if (currentSpeed < freeFlowSpeed * 0.4) {
          status = "Macet Padat";
        } else if (currentSpeed < freeFlowSpeed * 0.7) {
          status = "Padat Merayap";
        }
        return `PANTAUAN LALIN (Bundaran HI): Arus kendaraan terpantau ${status} dengan kecepatan rata-rata ${currentSpeed} km/jam.`;
      }
    } catch (err) {
      console.error("[Ticker Service] Failed to fetch TomTom traffic:", err);
    }
  }

  // Tidak ada API key TomTom — skip
  return "";
}

// Main Aggregator function
export async function getTickerData(): Promise<TickerData> {
  const now = Date.now();
  if (cachedData && now - lastCacheTime < CACHE_TTL) {
    return cachedData;
  }

  console.log("[Ticker Service] Cache expired or empty. Fetching live ticker data...");

  // Run all fetches in parallel
  const [bmkgResult, news, announcements, finance, traffic] = await Promise.all([
    fetchBMKGGempa(),
    fetchNewsRSS(),
    fetchInternalAnnouncements(),
    fetchFinanceData(),
    fetchTrafficData()
  ]);

  const hasRealData = Boolean(announcements || bmkgResult.text || traffic || news || finance);
  cachedData = {
    announcements,
    bmkg: bmkgResult.text,
    bmkgAlert: bmkgResult.alert,
    traffic,
    news,
    finance
  };
  lastCacheTime = hasRealData ? now : 0;

  return cachedData;
}
