"use client";

import { useEffect, useState } from "react";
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
import { signalsAPI } from "@/lib/api";
import { Signal } from "@/lib/types";
import { formatPrice, formatDate, formatRatePattern } from "@/lib/utils";
import { TrendingUp, Activity, Target, BarChart3 } from "lucide-react";

export default function Dashboard() {
  const [signals, setSignals] = useState<Signal[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalSignals: 0,
    longSignals: 0,
    shortSignals: 0,
    recentWinRate: 0,
  });

  useEffect(() => {
    loadSignals();
  }, []);

  const loadSignals = async () => {
    try {
      const result = await signalsAPI.list({ limit: 20 });
      setSignals(result.signals);

      // Calculate basic stats
      const longCount = result.signals.filter((s: Signal) => s.direction === "LONG").length;
      const shortCount = result.signals.filter((s: Signal) => s.direction === "SHORT").length;

      setStats({
        totalSignals: result.total,
        longSignals: longCount,
        shortSignals: shortCount,
        recentWinRate: 0, // Would need trade data to calculate
      });
    } catch (error) {
      console.error("Failed to load signals:", error);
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
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-[#1a1a1a] border-[#2a2a2a]">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">
                Total Signals
              </CardTitle>
              <Activity className="h-4 w-4 text-[#00ff00]" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.totalSignals}</div>
            </CardContent>
          </Card>

          <Card className="bg-[#1a1a1a] border-[#2a2a2a]">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">
                Long Signals
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-[#00ff00]" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#00ff00]">{stats.longSignals}</div>
            </CardContent>
          </Card>

          <Card className="bg-[#1a1a1a] border-[#2a2a2a]">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">
                Short Signals
              </CardTitle>
              <Target className="h-4 w-4 text-[#ff0000]" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#ff0000]">{stats.shortSignals}</div>
            </CardContent>
          </Card>

          <Card className="bg-[#1a1a1a] border-[#2a2a2a]">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">
                Win Rate
              </CardTitle>
              <BarChart3 className="h-4 w-4 text-[#00ff00]" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">--</div>
              <p className="text-xs text-gray-500 mt-1">Run backtest to calculate</p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Signals Table */}
        <Card className="bg-[#1a1a1a] border-[#2a2a2a]">
          <CardHeader>
            <CardTitle className="text-xl text-white">Recent Signals</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-gray-500">Loading signals...</div>
            ) : signals.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No signals found. Run a backtest to generate signals.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="border-[#2a2a2a] hover:bg-[#2a2a2a]">
                    <TableHead className="text-gray-400">Direction</TableHead>
                    <TableHead className="text-gray-400">Symbol</TableHead>
                    <TableHead className="text-gray-400">Timeframe</TableHead>
                    <TableHead className="text-gray-400">Entry Price</TableHead>
                    <TableHead className="text-gray-400">RSI</TableHead>
                    <TableHead className="text-gray-400">Rate Pattern</TableHead>
                    <TableHead className="text-gray-400">Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {signals.map((signal) => (
                    <TableRow
                      key={signal.id}
                      className="border-[#2a2a2a] hover:bg-[#2a2a2a]"
                    >
                      <TableCell>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            signal.direction === "LONG"
                              ? "bg-[#00ff00]/20 text-[#00ff00]"
                              : "bg-[#ff0000]/20 text-[#ff0000]"
                          }`}
                        >
                          {signal.direction}
                        </span>
                      </TableCell>
                      <TableCell className="font-medium text-white">
                        {signal.symbol}
                      </TableCell>
                      <TableCell className="text-gray-400">
                        {signal.timeframe}
                      </TableCell>
                      <TableCell className="text-white">
                        {formatPrice(signal.entry_price)}
                      </TableCell>
                      <TableCell className="text-gray-400">
                        {signal.rsi.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-gray-400 font-mono text-xs">
                        {formatRatePattern(signal)}
                      </TableCell>
                      <TableCell className="text-gray-400 text-sm">
                        {formatDate(signal.signal_time)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
