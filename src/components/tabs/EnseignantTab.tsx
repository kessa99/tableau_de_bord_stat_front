import React, { useState, useMemo } from 'react';
import { Search, User } from 'lucide-react';
import { useDataset } from '@/contexts/DatasetContext';
import { getTeacherStats, TeacherStat } from '@/lib/api';
import BarChart from '@/components/charts/BarChart';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const EnseignantTab: React.FC = () => {
  const { departementStats, currentDataset } = useDataset();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTeacher, setSelectedTeacher] = useState<string | null>(null);
  const [teacherStats, setTeacherStats] = useState<TeacherStat[]>([]);
  const [loading, setLoading] = useState(false);

  // Note: We'd need to get teachers list from a different endpoint
  // For now, using sample data
  const sampleTeachers = [
    'Pr. T. Lawson',
    'Pr. L. Mensah',
    'Pr. G. Komlan',
    'Dr. K. Agbeko',
    'Dr. M. Kpante',
  ];

  const filteredTeachers = useMemo(() => {
    return sampleTeachers.filter(t => 
      t.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm]);

  const handleTeacherSelect = async (teacher: string) => {
    if (!currentDataset) return;
    
    setSelectedTeacher(teacher);
    setLoading(true);
    
    try {
      const response = await getTeacherStats(currentDataset.id, teacher);
      if (response.status === 'succes') {
        setTeacherStats(Array.isArray(response.content) ? response.content : []);
      }
    } catch (error) {
      console.error('Failed to fetch teacher stats:', error);
      toast.error('Erreur lors du chargement des statistiques');
    } finally {
      setLoading(false);
    }
  };

  const chartData = useMemo(() => {
    if (!teacherStats.length) return { labels: [], values: [] };
    
    const sorted = [...teacherStats].sort((a, b) => b.moyenne - a.moyenne);
    return {
      labels: sorted.map(s => s.intitulé_matière.length > 20 
        ? s.intitulé_matière.slice(0, 20) + '...' 
        : s.intitulé_matière
      ),
      values: sorted.map(s => s.moyenne),
    };
  }, [teacherStats]);

  if (!currentDataset) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        <User className="w-16 h-16 mx-auto mb-4 opacity-50" />
        <p>Sélectionnez un dataset pour voir les statistiques par enseignant</p>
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
          placeholder="Rechercher un enseignant..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input pl-10"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Teacher List */}
        <div className="bg-card rounded-xl shadow-md border border-border/50 p-4">
          <h3 className="font-semibold text-foreground mb-4">Enseignants</h3>
          <div className="space-y-2">
            {filteredTeachers.map((teacher) => (
              <button
                key={teacher}
                onClick={() => handleTeacherSelect(teacher)}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-sm',
                  selectedTeacher === teacher
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-muted text-foreground'
                )}
              >
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                  <User className="w-4 h-4" />
                </div>
                {teacher}
              </button>
            ))}
          </div>
        </div>

        {/* Teacher Details */}
        <div className="lg:col-span-2 space-y-6">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : teacherStats.length > 0 ? (
            <>
              {/* Horizontal Bar Chart */}
              <div className="chart-container">
                <BarChart
                  labels={chartData.labels}
                  values={chartData.values}
                  title={`Moyennes par matière - ${selectedTeacher}`}
                  horizontal={true}
                  colorTheme="gradient"
                />
              </div>

              {/* Stats Table */}
              <div className="bg-card rounded-xl shadow-md border border-border/50 overflow-hidden">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Matière</th>
                      <th>Moyenne</th>
                      <th>Nb Étudiants</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teacherStats.map((stat, idx) => (
                      <tr key={idx}>
                        <td className="font-medium">{stat.intitulé_matière}</td>
                        <td>
                          <span className={cn(
                            'font-semibold',
                            stat.moyenne >= 10 ? 'text-success' : 'text-destructive'
                          )}>
                            {stat.moyenne.toFixed(2)}
                          </span>
                        </td>
                        <td>{stat.nb_etudiants}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Summary */}
              <div className="grid grid-cols-3 gap-4">
                <div className="stat-card text-center">
                  <p className="text-2xl font-bold text-primary">
                    {(teacherStats.reduce((acc, s) => acc + s.moyenne, 0) / teacherStats.length).toFixed(2)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Moyenne Globale</p>
                </div>
                <div className="stat-card text-center">
                  <p className="text-2xl font-bold text-accent">{teacherStats.length}</p>
                  <p className="text-xs text-muted-foreground mt-1">Matières enseignées</p>
                </div>
                <div className="stat-card text-center">
                  <p className="text-2xl font-bold text-foreground">
                    {teacherStats.reduce((acc, s) => acc + s.nb_etudiants, 0)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Total Étudiants</p>
                </div>
              </div>
            </>
          ) : selectedTeacher ? (
            <div className="text-center py-20 text-muted-foreground">
              <p>Aucune donnée disponible pour cet enseignant</p>
            </div>
          ) : (
            <div className="text-center py-20 text-muted-foreground">
              <User className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Sélectionnez un enseignant pour voir ses statistiques</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EnseignantTab;
