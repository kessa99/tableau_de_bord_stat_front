import React from 'react';
import { Users, BookOpen, TrendingUp, Award, Calculator, BarChart3 } from 'lucide-react';
import { useDataset } from '@/contexts/DatasetContext';
import HistogramChart from '@/components/charts/HistogramChart';

interface StatCardProps {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  trend?: string;
  trendUp?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ icon, value, label, trend, trendUp }) => (
  <div className="stat-card animate-slide-up">
    <div className="flex items-start justify-between">
      <div className="p-3 rounded-xl bg-primary/10">
        {icon}
      </div>
      {trend && (
        <span className={`text-xs font-medium px-2 py-1 rounded-full ${
          trendUp ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'
        }`}>
          {trend}
        </span>
      )}
    </div>
    <div className="mt-4">
      <p className="stat-card-value">{value}</p>
      <p className="stat-card-label">{label}</p>
    </div>
  </div>
);

const DashboardTab: React.FC = () => {
  const { globalStats, loading, currentDataset } = useDataset();

  if (!currentDataset) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
        <BarChart3 className="w-16 h-16 mb-4 opacity-50" />
        <p className="text-lg font-medium">Aucun dataset sélectionné</p>
        <p className="text-sm mt-1">Sélectionnez ou importez un fichier CSV pour commencer</p>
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

  if (!globalStats) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        <p>Aucune statistique disponible</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          icon={<Users className="w-5 h-5 text-primary" />}
          value={globalStats.total_etudiants.toLocaleString()}
          label="Total Étudiants"
        />
        <StatCard
          icon={<BookOpen className="w-5 h-5 text-primary" />}
          value={globalStats.total_notes.toLocaleString()}
          label="Total Notes"
        />
        <StatCard
          icon={<Calculator className="w-5 h-5 text-primary" />}
          value={globalStats.moyenne.toFixed(2)}
          label="Moyenne Générale"
        />
        <StatCard
          icon={<BarChart3 className="w-5 h-5 text-primary" />}
          value={globalStats.mediane.toFixed(2)}
          label="Médiane"
        />
        <StatCard
          icon={<TrendingUp className="w-5 h-5 text-primary" />}
          value={globalStats.ecart_type.toFixed(2)}
          label="Écart-type"
        />
        <StatCard
          icon={<Award className="w-5 h-5 text-primary" />}
          value={`${globalStats.taux_reussite_pct || ((globalStats as any)['taux_reussite_%'] || 0)}%`}
          label="Taux de Réussite"
          trend={`${(globalStats.taux_reussite_pct || (globalStats as any)['taux_reussite_%'] || 0) >= 50 ? '↑' : '↓'}`}
          trendUp={(globalStats.taux_reussite_pct || (globalStats as any)['taux_reussite_%'] || 0) >= 50}
        />
      </div>

      {/* Histogram */}
      <div className="chart-container">
        <HistogramChart
          histogramme={globalStats.histogramme}
          bins={globalStats.bins}
          title="Distribution des Notes"
        />
      </div>

      {/* Additional Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="stat-card">
          <h3 className="text-lg font-semibold text-foreground mb-4">Répartition par Résultat</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Étudiants ayant réussi (≥10)</span>
              <span className="font-semibold text-success">
                {Math.round(globalStats.total_etudiants * (globalStats.taux_reussite_pct || (globalStats as any)['taux_reussite_%'] || 0) / 100)}
              </span>
            </div>
            <div className="h-3 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-success rounded-full transition-all duration-500"
                style={{ width: `${globalStats.taux_reussite_pct || (globalStats as any)['taux_reussite_%'] || 0}%` }}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Étudiants en échec (&lt;10)</span>
              <span className="font-semibold text-destructive">
                {Math.round(globalStats.total_etudiants * (100 - (globalStats.taux_reussite_pct || (globalStats as any)['taux_reussite_%'] || 0)) / 100)}
              </span>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <h3 className="text-lg font-semibold text-foreground mb-4">Statistiques Clés</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-muted/50 rounded-lg text-center">
              <p className="text-2xl font-bold text-primary">{globalStats.moyenne.toFixed(1)}</p>
              <p className="text-xs text-muted-foreground mt-1">Moyenne</p>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg text-center">
              <p className="text-2xl font-bold text-accent">{globalStats.mediane.toFixed(1)}</p>
              <p className="text-xs text-muted-foreground mt-1">Médiane</p>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg text-center">
              <p className="text-2xl font-bold text-foreground">{globalStats.ecart_type.toFixed(2)}</p>
              <p className="text-xs text-muted-foreground mt-1">Écart-type</p>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg text-center">
              <p className="text-2xl font-bold text-success">
                {globalStats.taux_reussite_pct || (globalStats as any)['taux_reussite_%'] || 0}%
              </p>
              <p className="text-xs text-muted-foreground mt-1">Réussite</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardTab;
