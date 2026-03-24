"use client";

import { useEffect, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import styles from "./CollectionChart.module.css";

type MonthlyPoint = {
  month: string; // "Jan".."Dec"
  collection: string | number;
};

interface CollectionChartProps {
  data: MonthlyPoint[];
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

export function CollectionChart({ data }: CollectionChartProps) {
  useEffect(() => {
    console.log("[CollectionChart] raw data:", data);
  }, [data]);

  const chartData = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of data || []) {
      map.set(item.month, Number(item.collection ?? 0));
    }
    return MONTHS.map((m) => ({ month: m, collection: map.get(m) ?? 0 }));
  }, [data]);

  useEffect(() => {
    console.log("[CollectionChart] normalized chartData:", chartData);
  }, [chartData]);

  const handleTooltipFormatter = (value: unknown): string =>
    `₹${Number(value).toLocaleString("en-IN")}`;

  return (
    <div className={styles.card}>
      <div className={styles.chartContainer}>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="0" stroke="rgb(228 228 231)" vertical={false} />
            <XAxis dataKey="month" stroke="rgb(113 113 122)" style={{ fontSize: 11 }} />
            <YAxis stroke="rgb(113 113 122)" style={{ fontSize: 11 }} />
            <Tooltip
              contentStyle={{
                background: "white",
                border: "1px solid rgb(228 228 231)",
                borderRadius: 8,
                padding: "8px 12px",
              }}
              formatter={handleTooltipFormatter}
              labelStyle={{ color: "rgb(24 24 27)", fontWeight: 600 }}
            />
            <Bar
              dataKey="collection"
              fill="rgb(24 24 27)"
              radius={[6, 6, 0, 0]}
              barSize={35}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}