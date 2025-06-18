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
    Legend,
    ChartData,
    ChartOptions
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
    data: ChartData<'line'>;
    options?: ChartOptions<'line'>;
}

export default function MonthlyChart({ data, options }: MonthlyChartProps) {
    return (
        <div className='md:px-15'>
            <Line data={data} options={options} />;
        </div>
    )

}
