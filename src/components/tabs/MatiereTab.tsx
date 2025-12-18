import React, { useState, useMemo } from 'react';
import { Search, BookOpen } from 'lucide-react';
import { useDataset } from '@/contexts/DatasetContext';
import { getSubjectStats, SubjectStats } from '@/lib/api';
import HistogramChart from '@/components/charts/HistogramChart';
import BoxplotChart from '@/components/charts/BoxplotChart';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const MatiereTab: React.FC = () => {
  const { departementStats, currentDataset } = useDataset();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [subjectStats, setSubjectStats] = useState<SubjectStats | null>(null);
  const [loading, setLoading] = useState(false);

  const subjects = useMemo(() => {
    const uniqueSubjects = new Set<string>();
    departementStats.forEach(stat => uniqueSubjects.add(stat.intitulé_matière));
    return Array.from(uniqueSubjects).sort();
  }, [departementStats]);

  const filteredSubjects = useMemo(() => {
    return subjects.filter(s => 
      s.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [subjects, searchTerm]);

  const handleSubjectSelect = async (subject: string) => {
    if (!currentDataset) return;
    
    setSelectedSubject(subject);
    setLoading(true);
    
    try {
      const response = await getSubjectStats(currentDataset.id, subject);
      if (response.status === 'succes') {
        setSubjectStats(response.content);
      }
    } catch (error) {
      console.error('Failed to fetch subject stats:', error);
      toast.error('Erreur lors du chargement des statistiques');
    } finally {
      setLoading(false);
    }
  };

  if (!currentDataset) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-50" />
        <p>Sélectionnez un dataset pour voir les statistiques par matière</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input
          type="text"
          placeholder="Rechercher une matière..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input pl-10"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Subject List */}
        <div className="bg-card rounded-xl shadow-md border border-border/50 p-4 max-h-[600px] overflow-y-auto">
          <h3 className="font-semibold text-foreground mb-4">Matières ({filteredSubjects.length})</h3>
          <div className="space-y-2">
            {filteredSubjects.map((subject) => (
              <button
                key={subject}
                onClick={() => handleSubjectSelect(subject)}
                className={cn(
                  'w-full text-left px-4 py-3 rounded-lg transition-all text-sm',
                  selectedSubject === subject
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-muted text-foreground'
                )}
              >
                {subject}
              </button>
            ))}
          </div>
        </div>

        {/* Subject Details */}
        <div className="lg:col-span-2 space-y-6">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : subjectStats ? (
            <>
              {/* Stats Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="stat-card text-center">
                  <p className="text-2xl font-bold text-primary">{subjectStats.moyenne.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground mt-1">Moyenne</p>
                </div>
                <div className="stat-card text-center">
                  <p className="text-2xl font-bold text-accent">{subjectStats.mediane.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground mt-1">Médiane</p>
                </div>
                <div className="stat-card text-center">
                  <p className="text-2xl font-bold text-foreground">{subjectStats.total_etudiants}</p>
                  <p className="text-xs text-muted-foreground mt-1">Étudiants</p>
                </div>
                <div className="stat-card text-center">
                  <p className={cn(
                    'text-2xl font-bold',
                    (subjectStats.taux_reussite_pct || (subjectStats as any)['taux_reussite_%'] || 0) >= 50 
                      ? 'text-success' 
                      : 'text-destructive'
                  )}>
                    {subjectStats.taux_reussite_pct || (subjectStats as any)['taux_reussite_%'] || 0}%
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Réussite</p>
                </div>
              </div>

              {/* Boxplot */}
              <div className="chart-container">
                <BoxplotChart 
                  data={subjectStats.boxplot_data} 
                  label={subjectStats.matiere} 
                />
              </div>

              {/* Histogram */}
              <div className="chart-container">
                <HistogramChart
                  histogramme={subjectStats.histogramme}
                  bins={subjectStats.bins}
                  title={`Distribution - ${subjectStats.matiere}`}
                />
              </div>

              {/* Departments */}
              {subjectStats.departement && subjectStats.departement.length > 0 && (
                <div className="stat-card">
                  <h4 className="font-semibold text-foreground mb-3">Départements concernés</h4>
                  <div className="flex flex-wrap gap-2">
                    {[...new Set(subjectStats.departement)].map((dept, idx) => (
                      <span key={idx} className="px-3 py-1 bg-muted rounded-full text-sm text-muted-foreground">
                        {dept}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20 text-muted-foreground">
              <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Sélectionnez une matière pour voir ses statistiques</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MatiereTab;
