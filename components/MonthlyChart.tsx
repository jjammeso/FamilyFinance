'use client'

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from 'chart.js'
import { Line } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip)

interface MonthlyChartProps {
  data: ChartData<'line'>
  accessibilitySummary: string
}

const options: ChartOptions<'line'> = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    mode: 'index',
    intersect: false,
  },
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#0f172a',
      titleColor: '#f8fafc',
      bodyColor: '#e2e8f0',
      padding: 12,
      displayColors: false,
      callbacks: {
        label: context => `Total debt: ${Number(context.parsed.y).toLocaleString()}`,
      },
    },
  },
  scales: {
    x: {
      grid: { display: false },
      border: { display: false },
      ticks: {
        color: '#64748b',
        maxRotation: 0,
        autoSkip: true,
      },
    },
    y: {
      beginAtZero: true,
      border: { display: false },
      grid: { color: 'rgba(148, 163, 184, 0.2)' },
      ticks: {
        color: '#64748b',
        callback: value => Number(value).toLocaleString(),
      },
    },
  },
}

export default function MonthlyChart({ data, accessibilitySummary }: MonthlyChartProps) {
  return (
    <div className="h-64 w-full sm:h-80 lg:h-96">
      <Line data={data} options={options} role="img" aria-label={accessibilitySummary} />
    </div>
  )
}
