"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { backtestAPI } from "@/lib/api";
import { BacktestResult, BacktestTrade } from "@/lib/types";
import { formatPrice, formatPercent, formatNumber } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function BacktestPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<BacktestResult | null>(null);
  const [trades, setTrades] = useState<BacktestTrade[]>([]);

  // Form state
  const [symbol, setSymbol] = useState("BTCUSDT");
  const [timeframe, setTimeframe] = useState("5");
  const [startDate, setStartDate] = useState("2024-01-01");
  const [endDate, setEndDate] = useState("2024-12-31");

  const runBacktest = async () => {
    setLoading(true);
    try {
      const response = await backtestAPI.run({
        symbol,
        timeframe,
        startDate,
        endDate,
        rsiLength: 14,
        wmaLength: 45,
        emaLength: 9,
        atrLength: 14,
        leverage: 10,
        atrMultiplier: 2.0,
        riskRewardRatio: 2.0,
      });

      if (response.backtestId) {
        const detailsResponse = await backtestAPI.getResults(response.backtestId);
        setResults(detailsResponse.summary);
        setTrades(detailsResponse.trades.slice(0, 50)); // Show first 50 trades

        toast({
          title: "Backtest Complete",
          description: `Processed ${detailsResponse.summary.total_trades} trades`,
        });
      }
    } catch (error) {
      console.error("Backtest failed:", error);
      toast({
        title: "Backtest Failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header */}
      <header className="border-b border-[#2a2a2a] bg-[#1a1a1a]">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-[#00ff00]">
              Crypto Backtest Platform
            </h1>
            <nav className="flex gap-4">
              <Link href="/">
                <Button variant="ghost" className="text-white hover:text-[#00ff00]">
                  Dashboard
                </Button>
              </Link>
              <Link href="/backtest">
                <Button variant="ghost" className="text-white hover:text-[#00ff00]">
                  Backtest
                </Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Sidebar - Config Panel */}
          <div className="lg:col-span-1">
            <Card className="bg-[#1a1a1a] border-[#2a2a2a] sticky top-4">
              <CardHeader>
                <CardTitle className="text-white">Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Symbol</label>
                  <select
                    value={symbol}
                    onChange={(e) => setSymbol(e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-[#2a2a2a] text-white rounded px-3 py-2"
                  >
                    <option value="BTCUSDT">BTCUSDT</option>
                    <option value="ETHUSDT">ETHUSDT</option>
                    <option value="BNBUSDT">BNBUSDT</option>
                    <option value="SOLUSDT">SOLUSDT</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Timeframe</label>
                  <select
                    value={timeframe}
                    onChange={(e) => setTimeframe(e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-[#2a2a2a] text-white rounded px-3 py-2"
                  >
                    <option value="5">5m</option>
                    <option value="15">15m</option>
                    <option value="60">1h</option>
                    <option value="240">4h</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-[#2a2a2a] text-white rounded px-3 py-2"
                  />
                </div>

                <div>
                  <label className="text-sm text-gray-400 mb-2 block">End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-[#2a2a2a] text-white rounded px-3 py-2"
                  />
                </div>

                <Button
                  onClick={runBacktest}
                  disabled={loading}
                  className="w-full bg-[#00ff00] text-black hover:bg-[#00cc00]"
                >
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {loading ? "Running..." : "Run Backtest"}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Main Area - Results */}
          <div className="lg:col-span-3 space-y-6">
            {!results ? (
              <Card className="bg-[#1a1a1a] border-[#2a2a2a]">
                <CardContent className="py-16">
                  <div className="text-center text-gray-500">
                    <p className="text-lg mb-2">No backtest results yet</p>
                    <p className="text-sm">Configure parameters and run a backtest to see results</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Statistics Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Card className="bg-[#1a1a1a] border-[#2a2a2a]">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-gray-400">
                        Win Rate
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div
                        className={`text-2xl font-bold ${
                          results.win_rate >= 50 ? "text-[#00ff00]" : "text-[#ff0000]"
                        }`}
                      >
                        {formatPercent(results.win_rate, 1)}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {results.winning_trades}/{results.total_trades} wins
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-[#1a1a1a] border-[#2a2a2a]">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-gray-400">
                        Total PnL
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div
                        className={`text-2xl font-bold ${
                          results.total_pnl >= 0 ? "text-[#00ff00]" : "text-[#ff0000]"
                        }`}
                      >
                        {formatPrice(results.total_pnl)}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">Net profit/loss</p>
                    </CardContent>
                  </Card>

                  <Card className="bg-[#1a1a1a] border-[#2a2a2a]">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-gray-400">
                        Sharpe Ratio
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-white">
                        {results.sharpe_ratio ? formatNumber(results.sharpe_ratio, 2) : "N/A"}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">Risk-adjusted return</p>
                    </CardContent>
                  </Card>

                  <Card className="bg-[#1a1a1a] border-[#2a2a2a]">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-gray-400">
                        Max Drawdown
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-[#ff0000]">
                        {results.max_drawdown ? formatPercent(results.max_drawdown, 2) : "N/A"}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">Peak to trough</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Trades Table */}
                <Card className="bg-[#1a1a1a] border-[#2a2a2a]">
                  <CardHeader>
                    <CardTitle className="text-white">Recent Trades</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow className="border-[#2a2a2a] hover:bg-[#2a2a2a]">
                          <TableHead className="text-gray-400">Direction</TableHead>
                          <TableHead className="text-gray-400">Entry</TableHead>
                          <TableHead className="text-gray-400">Exit</TableHead>
                          <TableHead className="text-gray-400">Exit Reason</TableHead>
                          <TableHead className="text-gray-400">PnL</TableHead>
                          <TableHead className="text-gray-400">PnL %</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {trades.map((trade) => (
                          <TableRow
                            key={trade.id}
                            className="border-[#2a2a2a] hover:bg-[#2a2a2a]"
                          >
                            <TableCell>
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  trade.direction === "LONG"
                                    ? "bg-[#00ff00]/20 text-[#00ff00]"
                                    : "bg-[#ff0000]/20 text-[#ff0000]"
                                }`}
                              >
                                {trade.direction}
                              </span>
                            </TableCell>
                            <TableCell className="text-white">
                              {formatPrice(trade.entry_price)}
                            </TableCell>
                            <TableCell className="text-white">
                              {formatPrice(trade.exit_price)}
                            </TableCell>
                            <TableCell className="text-gray-400">{trade.exit_reason}</TableCell>
                            <TableCell
                              className={
                                trade.pnl >= 0 ? "text-[#00ff00]" : "text-[#ff0000]"
                              }
                            >
                              {formatPrice(trade.pnl)}
                            </TableCell>
                            <TableCell
                              className={
                                trade.pnl_percent >= 0 ? "text-[#00ff00]" : "text-[#ff0000]"
                              }
                            >
                              {formatPercent(trade.pnl_percent)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
