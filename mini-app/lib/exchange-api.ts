"use server";

export async function fetchExchangePrices(symbols: string[]): Promise<Record<string, Record<string, number>>> {
  // Placeholder: return mock data
  const exchanges = ["Binance", "Bybit", "OKX", "Coinbase"];
  const data: Record<string, Record<string, number>> = {};
  for (const ex of exchanges) {
    data[ex] = {};
    for (const sym of symbols) {
      // mock price: random between 10000 and 20000
      data[ex][sym] = 10000 + Math.random() * 10000;
    }
  }
  return data;
}

export async function normalizeSymbol(symbol: string): Promise<string> {
  // Simple normalization: replace dashes with empty
  return symbol.replace(/-/g, "").toUpperCase();
}
