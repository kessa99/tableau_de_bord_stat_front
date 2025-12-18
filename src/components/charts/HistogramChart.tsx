import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface HistogramChartProps {
  histogramme: number[];
  bins: number[];
  title?: string;
}

const HistogramChart: React.FC<HistogramChartProps> = ({ histogramme, bins, title = 'Distribution des Notes' }) => {
  const labels = bins.slice(0, -1).map((bin, i) => `${bin}-${bins[i + 1]}`);

  const data = {
    labels,
    datasets: [
      {
        label: 'Nombre d\'étudiants',
        data: histogramme,
        backgroundColor: 'hsla(210, 100%, 20%, 0.8)',
        borderColor: 'hsl(210, 100%, 20%)',
        borderWidth: 1,
        borderRadius: 4,
        hoverBackgroundColor: 'hsl(199, 89%, 48%)',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: title,
        font: {
          size: 16,
          weight: 600,
        },
        color: '#1a365d',
        padding: { bottom: 20 },
      },
      tooltip: {
        backgroundColor: 'hsl(210, 100%, 20%)',
        titleFont: { size: 13 },
        bodyFont: { size: 12 },
        padding: 12,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: { size: 11 },
          color: '#64748b',
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
        ticks: {
          font: { size: 11 },
          color: '#64748b',
        },
      },
    },
  };

  return (
    <div className="h-80">
      <Bar data={data} options={options} />
    </div>
  );
};

export default HistogramChart;
