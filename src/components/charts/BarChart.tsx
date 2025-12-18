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

interface BarChartProps {
  labels: string[];
  values: number[];
  title?: string;
  horizontal?: boolean;
  colorTheme?: 'primary' | 'success' | 'gradient';
}

const BarChart: React.FC<BarChartProps> = ({
  labels,
  values,
  title = '',
  horizontal = false,
  colorTheme = 'primary',
}) => {
  const getColors = () => {
    switch (colorTheme) {
      case 'success':
        return {
          bg: 'hsla(142, 76%, 36%, 0.8)',
          border: 'hsl(142, 76%, 36%)',
          hover: 'hsl(142, 76%, 45%)',
        };
      case 'gradient':
        return {
          bg: values.map((_, i) => {
            const hue = 210 - (i * 10);
            return `hsla(${hue}, 80%, ${40 + i * 3}%, 0.8)`;
          }),
          border: values.map((_, i) => {
            const hue = 210 - (i * 10);
            return `hsl(${hue}, 80%, ${40 + i * 3}%)`;
          }),
          hover: values.map((_, i) => {
            const hue = 210 - (i * 10);
            return `hsl(${hue}, 80%, ${50 + i * 3}%)`;
          }),
        };
      default:
        return {
          bg: 'hsla(210, 100%, 20%, 0.8)',
          border: 'hsl(210, 100%, 20%)',
          hover: 'hsl(199, 89%, 48%)',
        };
    }
  };

  const colors = getColors();

  const data = {
    labels,
    datasets: [
      {
        label: 'Moyenne',
        data: values,
        backgroundColor: colors.bg,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: 4,
        hoverBackgroundColor: colors.hover,
      },
    ],
  };

  const options = {
    indexAxis: horizontal ? ('y' as const) : ('x' as const),
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: !!title,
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
        callbacks: {
          label: (context: any) => `Moyenne: ${context.raw.toFixed(2)}/20`,
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: horizontal,
          color: 'rgba(0, 0, 0, 0.05)',
        },
        ticks: {
          font: { size: 11 },
          color: '#64748b',
        },
        max: horizontal ? 20 : undefined,
      },
      y: {
        beginAtZero: true,
        max: horizontal ? undefined : 20,
        grid: {
          display: !horizontal,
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

export default BarChart;
