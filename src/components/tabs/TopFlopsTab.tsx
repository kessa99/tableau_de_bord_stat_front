import React, { useMemo } from 'react';
import { TrendingUp, TrendingDown, Award, AlertTriangle } from 'lucide-react';
import { useDataset } from '@/contexts/DatasetContext';
import BarChart from '@/components/charts/BarChart';
import { cn } from '@/lib/utils';

const TopFlopsTab: React.FC = () => {
  const { departementStats, currentDataset, loading } = useDataset();

  const topMatieres = useMemo(() => {
    if (!departementStats.length) return [];
    
    const uniqueMatieres = new Map<string, { moyenne: number; count: number }>();
    
    departementStats.forEach(stat => {
      const existing = uniqueMatieres.get(stat.intitulé_matière);
      if (existing) {
        existing.moyenne = (existing.moyenne * existing.count + stat.moyenne * stat.nb_etudiants) / (existing.count + stat.nb_etudiants);
        existing.count += stat.nb_etudiants;
      } else {
        uniqueMatieres.set(stat.intitulé_matière, {
          moyenne: stat.moyenne,
          count: stat.nb_etudiants,
        });
      }
    });
    
    return Array.from(uniqueMatieres.entries())
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.moyenne - a.moyenne);
  }, [departementStats]);

  const top5 = topMatieres.slice(0, 5);
  const flop5 = [...topMatieres].sort((a, b) => a.moyenne - b.moyenne).slice(0, 5);

  if (!currentDataset) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        <Award className="w-16 h-16 mx-auto mb-4 opacity-50" />
        <p>Sélectionnez un dataset pour voir les tops et flops</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top 5 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="chart-container">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 rounded-lg bg-success/10">
              <TrendingUp className="w-5 h-5 text-success" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">Top 5 Matières</h3>
          </div>
          <BarChart
            labels={top5.map(m => m.name.length > 15 ? m.name.slice(0, 15) + '...' : m.name)}
            values={top5.map(m => m.moyenne)}
            colorTheme="success"
          />
        </div>

        <div className="space-y-3">
          {top5.map((matiere, idx) => (
            <div 
              key={matiere.name}
              className="stat-card flex items-center gap-4"
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              <div className={cn(
                'w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm',
                idx === 0 ? 'bg-yellow-500 text-white' :
                idx === 1 ? 'bg-gray-400 text-white' :
                idx === 2 ? 'bg-amber-600 text-white' :
                'bg-muted text-muted-foreground'
              )}>
                #{idx + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground truncate">{matiere.name}</p>
                <p className="text-xs text-muted-foreground">{matiere.count} étudiants</p>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-success">{matiere.moyenne.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">moyenne</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Flop 5 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="chart-container">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 rounded-lg bg-destructive/10">
              <TrendingDown className="w-5 h-5 text-destructive" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">Flop 5 Matières</h3>
          </div>
          <BarChart
            labels={flop5.map(m => m.name.length > 15 ? m.name.slice(0, 15) + '...' : m.name)}
            values={flop5.map(m => m.moyenne)}
            colorTheme="primary"
          />
        </div>

        <div className="space-y-3">
          {flop5.map((matiere, idx) => (
            <div 
              key={matiere.name}
              className="stat-card flex items-center gap-4"
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-destructive" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground truncate">{matiere.name}</p>
                <p className="text-xs text-muted-foreground">{matiere.count} étudiants</p>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-destructive">{matiere.moyenne.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">moyenne</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="stat-card text-center">
          <p className="text-3xl font-bold text-success">
            {topMatieres.filter(m => m.moyenne >= 10).length}
          </p>
          <p className="text-muted-foreground mt-1">Matières avec moyenne ≥ 10</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-3xl font-bold text-destructive">
            {topMatieres.filter(m => m.moyenne < 10).length}
          </p>
          <p className="text-muted-foreground mt-1">Matières avec moyenne &lt; 10</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-3xl font-bold text-accent">
            {topMatieres.length > 0 
              ? (topMatieres.reduce((acc, m) => acc + m.moyenne, 0) / topMatieres.length).toFixed(2)
              : '0.00'
            }
          </p>
          <p className="text-muted-foreground mt-1">Moyenne générale des matières</p>
        </div>
      </div>
    </div>
  );
};

export default TopFlopsTab;
