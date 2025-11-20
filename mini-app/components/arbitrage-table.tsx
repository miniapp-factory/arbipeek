"use client";

import { useEffect, useState } from "react";
import { fetchExchangePrices, normalizeSymbol } from "@/lib/exchange-api";
import { Table, TableHeader, TableBody, TableRow, TableCell, TableHead } from "@/components/ui/table";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface PriceData {
  exchange: string;
  symbol: string;
  price: number;
}

export default function ArbitrageTable() {
  const [symbols, setSymbols] = useState<string[]>(["BTCUSDT", "ETHUSDT"]);
  const [prices, setPrices] = useState<Record<string, Record<string, number>>>({});
  const [threshold, setThreshold] = useState<number>(1);

  useEffect(() => {
    async function load() {
      const data = await fetchExchangePrices(symbols);
      setPrices(data);
    }
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, [symbols]);

  const exchanges = Object.keys(prices);
  const rows = symbols.map((symbol) => {
    const row: Record<string, number> = {};
    exchanges.forEach((ex) => {
      row[ex] = prices[ex][symbol] ?? 0;
    });
    return row;
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Arbitrage Opportunities</CardTitle>
        <CardDescription>
          <Input
            placeholder="Comma separated symbols"
            value={symbols.join(",")}
            onChange={(e) => setSymbols(e.target.value.split(",").map((s) => s.trim()))}
          />
          <Input
            type="number"
            placeholder="Threshold %"
            value={threshold}
            onChange={(e) => setThreshold(parseFloat(e.target.value))}
          />
        </CardDescription>
      </CardHeader>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Symbol</TableHead>
            {exchanges.map((ex) => (
              <TableHead key={ex}>{ex}</TableHead>
            ))}
            <TableHead>Spread %</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, idx) => {
            const pricesArray = exchanges.map((ex) => row[ex]);
            const min = Math.min(...pricesArray);
            const max = Math.max(...pricesArray);
            const spread = ((max - min) / min) * 100;
            const highlight = spread >= threshold;
            return (
              <TableRow key={idx} className={highlight ? "bg-yellow-100" : ""}>
                <TableCell>{symbols[idx]}</TableCell>
                {exchanges.map((ex) => (
                  <TableCell key={ex}>{row[ex]?.toFixed(2) ?? "-"}</TableCell>
                ))}
                <TableCell>{spread.toFixed(2)}%</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
}
