// app/page.tsx
import React from 'react';
import { getMonthlytotal } from '../action/actions';
import MonthlyChart from '@/components/MonthlyChart';

export default async function Page() {
    const monthlyTotal = await getMonthlytotal();


    if (!monthlyTotal.length) return null;

    const labels = monthlyTotal.map(m =>
        new Date(m.date).toLocaleDateString('en-CA', { month: 'short', year: 'numeric' })
    );
    const data = {
        labels,
        datasets: [{
            label: 'Total Debt',
            data: monthlyTotal.map(m => m.amount),
            /* ─────── Styling ─────── */
            // line color
            borderColor: 'rgba(75, 192, 192, 1)',
            // fill area under the line
            backgroundColor: 'rgba(75, 192, 192, 0.2)',
            // point styles
            pointBackgroundColor: '#4bc0c0',
            pointBorderColor: '#fff',
            pointRadius: 5,
            tension: 0.3,
            fill: true,
        }],
    };
    const options = {
        responsive: true,
        plugins: {
            legend: { position: 'top' as const },
            title: { display: true, text: 'Monthly Total Debt' },
        },
    };

    return <>
        <MonthlyChart data={data} options={options} />
    </>;
}
