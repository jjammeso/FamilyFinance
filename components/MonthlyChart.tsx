'use client';  // ✏️ This flags it as a Client Component

import React from 'react';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface MonthlyChartProps {
  data: {
    labels: string[];
    datasets: { label: string; data: number[]; fill: boolean; tension: number }[];
  };
  options: any;
}

export default function MonthlyChart({ data, options }: MonthlyChartProps) {
  return <Line data={data} options={options} />;
}
