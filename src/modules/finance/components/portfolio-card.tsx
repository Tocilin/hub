"use client";

import { TrendingDown, TrendingUp } from "lucide-react";
import { useSyncExternalStore } from "react";
import { Bar, BarChart, Pie, PieChart, Treemap, XAxis, YAxis } from "recharts";

import { appColorClass, appFillClass } from "@/components/platform/app-icon";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { cn } from "@/lib/utils";

import { formatDay, formatWholeMoney } from "../lib/format";
import { type Portfolio, sharesOf, totalOf } from "../lib/portfolio";

/** "↘ −$4,321 (−0.7%)" since last month, red when down and green when up. */
function Trend({
  change,
  currency,
}: {
  change: { amount: number; percent: number };
  currency: string;
}) {
  const down = change.amount < 0;
  const Icon = down ? TrendingDown : TrendingUp;
  const sign = down ? "−" : "+";
  return (
    <span
      className={cn(
        "flex items-center gap-1 text-sm font-medium tabular-nums",
        down ? "text-destructive" : "text-success",
      )}
    >
      <Icon aria-hidden="true" className="size-4" />
      <span className="sr-only">{down ? "Down" : "Up"}</span>
      {sign}
      {formatWholeMoney(Math.abs(change.amount), currency)} ({sign}
      {Math.abs(change.percent).toFixed(1)}%)
      <span className="sr-only"> since last month</span>
    </span>
  );
}

const CHARTS = [
  { value: "bar", label: "Bar" },
  { value: "pie", label: "Pie" },
  { value: "treemap", label: "Treemap" },
] as const;
type Chart = (typeof CHARTS)[number]["value"];

/** The picked chart is remembered on this device. */
const CHART_KEY = "hub.finance.portfolio-chart";
const CHART_EVENT = "hub:portfolio-chart";

function readChart(): Chart {
  const saved = window.localStorage.getItem(CHART_KEY);
  return CHARTS.some((chart) => chart.value === saved) ? (saved as Chart) : "bar";
}

function subscribeChart(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHART_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHART_EVENT, onChange);
  };
}

function useChart(): [Chart, (chart: Chart) => void] {
  const chart = useSyncExternalStore(subscribeChart, readChart, () => "bar" as const);
  const setChart = (next: Chart) => {
    window.localStorage.setItem(CHART_KEY, next);
    window.dispatchEvent(new Event(CHART_EVENT));
  };
  return [chart, setChart];
}

/** Chart colors keyed h0, h1, … so ChartContainer can expose them as --color-h0, …. */
function chartConfigOf(portfolio: Portfolio): ChartConfig {
  return Object.fromEntries(
    portfolio.holdings.map((holding, index) => [
      keyOf(index),
      { label: holding.name, color: `var(--app-${holding.color})` },
    ]),
  );
}

const keyOf = (index: number) => `h${index}`;

/** One tooltip row: the holding's dot, name and amount. Works for every chart. */
function tooltipRowFor(portfolio: Portfolio) {
  return function TooltipRow(
    _value: unknown,
    _name: unknown,
    item: { dataKey?: unknown; payload?: unknown },
  ) {
    const fromPayload = (item.payload as { key?: string } | undefined)?.key;
    const key =
      typeof item.dataKey === "string" && /^h\d+$/.test(item.dataKey) ? item.dataKey : fromPayload;
    const holding = key ? portfolio.holdings[Number(key.slice(1))] : undefined;
    if (!holding) return null;
    return (
      <div className="flex w-full items-center gap-2">
        <span className={cn("size-2.5 shrink-0 rounded-pill", appColorClass[holding.color])} />
        <span className="text-muted-foreground">{holding.name}</span>
        <span className="ml-auto pl-3 font-medium text-foreground tabular-nums">
          {formatWholeMoney(holding.amount, portfolio.currency)}
        </span>
      </div>
    );
  };
}

function BarChartView({ portfolio }: { portfolio: Portfolio }) {
  const row = Object.fromEntries(portfolio.holdings.map((h, i) => [keyOf(i), h.amount]));
  const tooltipRow = tooltipRowFor(portfolio);
  return (
    <ChartContainer
      config={chartConfigOf(portfolio)}
      className="aspect-auto h-3 w-full [&_.recharts-surface]:overflow-hidden [&_.recharts-surface]:rounded-pill"
    >
      <BarChart data={[row]} layout="vertical" margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
        <XAxis type="number" hide domain={[0, totalOf(portfolio)]} />
        <YAxis type="category" hide />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent hideLabel formatter={tooltipRow} />}
        />
        {portfolio.holdings.map((holding, index) => (
          <Bar
            key={holding.name}
            dataKey={keyOf(index)}
            stackId="total"
            fill={`var(--color-${keyOf(index)})`}
            stroke="var(--card)"
            strokeWidth={2}
          />
        ))}
      </BarChart>
    </ChartContainer>
  );
}

function PieChartView({ portfolio }: { portfolio: Portfolio }) {
  const data = portfolio.holdings.map((holding, index) => ({
    key: keyOf(index),
    amount: holding.amount,
    fill: `var(--color-${keyOf(index)})`,
  }));
  const tooltipRow = tooltipRowFor(portfolio);
  return (
    <ChartContainer config={chartConfigOf(portfolio)} className="mx-auto aspect-square h-56">
      <PieChart>
        <ChartTooltip content={<ChartTooltipContent hideLabel formatter={tooltipRow} />} />
        <Pie
          data={data}
          dataKey="amount"
          nameKey="key"
          startAngle={90}
          endAngle={-270}
          stroke="var(--card)"
          strokeWidth={2}
        />
      </PieChart>
    </ChartContainer>
  );
}

type TileProps = {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  depth?: number;
  index?: number;
};

/** One treemap tile; Recharts clones it with each node's box. */
function TreemapTile({
  portfolio,
  shares,
  x = 0,
  y = 0,
  width = 0,
  height = 0,
  depth,
  index = 0,
}: TileProps & { portfolio: Portfolio; shares: number[] }) {
  {
    // Recharts also draws the root box; only the holdings get a tile.
    if (depth !== 1) return null;
    const holding = portfolio.holdings[index];
    if (!holding) return null;
    // Small tiles show only the share, the smallest show nothing: the list has it all.
    const full = width >= 96 && height >= 64;
    const share = width >= 36 && height >= 28;
    return (
      <g>
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          className={cn(appFillClass[holding.color], "stroke-card rx-md")}
          strokeWidth={4}
        />
        {full && (
          <>
            <text x={x + 10} y={y + 22} className="fill-app-foreground text-sm font-medium">
              {holding.name}
            </text>
            <text x={x + 10} y={y + 40} className="fill-app-foreground text-sm tabular-nums">
              {formatWholeMoney(holding.amount, portfolio.currency)}
            </text>
          </>
        )}
        {share && (
          <text
            x={x + 10}
            y={y + (full ? 57 : 20)}
            className="fill-app-foreground text-xs tabular-nums"
          >
            {shares[index]}%
          </text>
        )}
      </g>
    );
  }
}

function TreemapView({ portfolio }: { portfolio: Portfolio }) {
  const shares = sharesOf(portfolio);
  const data = portfolio.holdings.map((holding, index) => ({
    key: keyOf(index),
    name: holding.name,
    amount: holding.amount,
  }));
  const tooltipRow = tooltipRowFor(portfolio);
  return (
    <ChartContainer config={chartConfigOf(portfolio)} className="aspect-auto h-56 w-full">
      <Treemap
        data={data}
        dataKey="amount"
        nameKey="key"
        isAnimationActive={false}
        content={<TreemapTile portfolio={portfolio} shares={shares} />}
      >
        <ChartTooltip content={<ChartTooltipContent hideLabel formatter={tooltipRow} />} />
      </Treemap>
    </ChartContainer>
  );
}

/**
 * What everything is worth: the total, a chart split by holding (bar, pie or treemap, picked
 * from a menu), and a row per holding with its amount and share. The chart is a picture of
 * the rows, so screen readers skip it.
 */
export function PortfolioCard({ portfolio }: { portfolio: Portfolio }) {
  const total = totalOf(portfolio);
  const shares = sharesOf(portfolio);
  const [chart, setChart] = useChart();

  return (
    <section aria-labelledby="finance-portfolio" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="finance-portfolio" className="text-lg font-semibold tracking-tight">
          Portfolio
        </h2>
        <p className="text-sm text-muted-foreground">
          Updated <time dateTime={portfolio.asOf}>{formatDay(portfolio.asOf)}</time>
        </p>
      </div>

      <div className="space-y-5 rounded-xl bg-card p-4 shadow-raised ring-1 ring-foreground/10">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Total</p>
            <p className="flex flex-wrap items-baseline gap-x-3">
              <span className="text-3xl font-semibold tracking-tight tabular-nums">
                {formatWholeMoney(total, portfolio.currency)}
              </span>
              {portfolio.change && (
                <Trend change={portfolio.change} currency={portfolio.currency} />
              )}
            </p>
          </div>
          <Select value={chart} onValueChange={(value) => setChart(value as Chart)}>
            <SelectTrigger size="sm" aria-label="Chart" className="shrink-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper" align="end">
              {CHARTS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div data-chart-kind={chart}>
          {chart === "bar" && <BarChartView portfolio={portfolio} />}
          {chart === "pie" && <PieChartView portfolio={portfolio} />}
          {chart === "treemap" && <TreemapView portfolio={portfolio} />}
        </div>

        <ul className="divide-y">
          {portfolio.holdings.map((holding, index) => (
            <li key={holding.name} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
              <span
                aria-hidden="true"
                className={cn("size-2.5 shrink-0 rounded-pill", appColorClass[holding.color])}
              />
              <span className="min-w-0 flex-1 font-medium">{holding.name}</span>
              <span className="tabular-nums">
                {formatWholeMoney(holding.amount, portfolio.currency)}
              </span>
              <span className="w-10 text-right text-sm text-muted-foreground tabular-nums">
                {shares[index]}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
