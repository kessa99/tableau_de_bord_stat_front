import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

interface BoxplotChartProps {
  data: number[];
  label: string;
}

const BoxplotChart: React.FC<BoxplotChartProps> = ({ data, label }) => {
  const stats = useMemo(() => {
    if (!data || data.length === 0) return null;
    
    const sorted = [...data].sort((a, b) => a - b);
    const n = sorted.length;
    
    const min = sorted[0];
    const max = sorted[n - 1];
    const median = n % 2 === 0 
      ? (sorted[n/2 - 1] + sorted[n/2]) / 2 
      : sorted[Math.floor(n/2)];
    
    const q1Index = Math.floor(n * 0.25);
    const q3Index = Math.floor(n * 0.75);
    const q1 = sorted[q1Index];
    const q3 = sorted[q3Index];
    
    return { min, q1, median, q3, max };
  }, [data]);

  if (!stats) {
    return <div className="h-48 flex items-center justify-center text-muted-foreground">Pas de données</div>;
  }

  // Custom boxplot visualization using CSS
  return (
    <div className="p-6">
      <h4 className="text-sm font-semibold text-foreground mb-4">{label} - Distribution des notes</h4>
      
      <div className="relative h-24 bg-muted/30 rounded-lg overflow-hidden">
        {/* Scale markers */}
        <div className="absolute inset-x-0 top-0 h-6 flex justify-between px-2 text-xs text-muted-foreground">
          {[0, 5, 10, 15, 20].map(val => (
            <span key={val} style={{ left: `${(val / 20) * 100}%` }} className="absolute">
              {val}
            </span>
          ))}
        </div>
        
        {/* Boxplot */}
        <div className="absolute inset-x-0 top-8 h-12 px-2">
          {/* Whisker line */}
          <div 
            className="absolute h-0.5 bg-primary top-1/2 -translate-y-1/2"
            style={{ 
              left: `${(stats.min / 20) * 100}%`, 
              width: `${((stats.max - stats.min) / 20) * 100}%` 
            }}
          />
          
          {/* Box (IQR) */}
          <div 
            className="absolute h-full bg-primary/20 border-2 border-primary rounded"
            style={{ 
              left: `${(stats.q1 / 20) * 100}%`, 
              width: `${((stats.q3 - stats.q1) / 20) * 100}%` 
            }}
          />
          
          {/* Median line */}
          <div 
            className="absolute h-full w-1 bg-accent"
            style={{ left: `${(stats.median / 20) * 100}%` }}
          />
          
          {/* Min whisker end */}
          <div 
            className="absolute h-4 w-0.5 bg-primary top-1/2 -translate-y-1/2"
            style={{ left: `${(stats.min / 20) * 100}%` }}
          />
          
          {/* Max whisker end */}
          <div 
            className="absolute h-4 w-0.5 bg-primary top-1/2 -translate-y-1/2"
            style={{ left: `${(stats.max / 20) * 100}%` }}
          />
        </div>
      </div>
      
      {/* Stats legend */}
      <div className="mt-4 grid grid-cols-5 gap-2 text-center text-xs">
        <div>
          <div className="text-muted-foreground">Min</div>
          <div className="font-semibold text-foreground">{stats.min.toFixed(1)}</div>
        </div>
        <div>
          <div className="text-muted-foreground">Q1</div>
          <div className="font-semibold text-foreground">{stats.q1.toFixed(1)}</div>
        </div>
        <div>
          <div className="text-muted-foreground">Médiane</div>
          <div className="font-semibold text-accent">{stats.median.toFixed(1)}</div>
        </div>
        <div>
          <div className="text-muted-foreground">Q3</div>
          <div className="font-semibold text-foreground">{stats.q3.toFixed(1)}</div>
        </div>
        <div>
          <div className="text-muted-foreground">Max</div>
          <div className="font-semibold text-foreground">{stats.max.toFixed(1)}</div>
        </div>
      </div>
    </div>
  );
};

export default BoxplotChart;
