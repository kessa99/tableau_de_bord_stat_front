import React, { useState, useMemo } from 'react';
import { Search, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { useDataset } from '@/contexts/DatasetContext';
import BarChart from '@/components/charts/BarChart';
import { cn } from '@/lib/utils';

const DepartementTab: React.FC = () => {
  const { departementStats, loading, currentDataset } = useDataset();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<'departement' | 'moyenne' | 'taux_reussite'>('departement');
  const [sortAsc, setSortAsc] = useState(true);
  const [selectedDepartement, setSelectedDepartement] = useState<string | null>(null);

  const departments = useMemo(() => {
    const deptMap = new Map<string, { 
      moyenne: number; 
      total: number; 
      tauxReussite: number;
      matieres: typeof departementStats;
    }>();
    
    departementStats.forEach(stat => {
      const existing = deptMap.get(stat.departement);
      if (existing) {
        existing.moyenne = (existing.moyenne * existing.total + stat.moyenne * stat.nb_etudiants) / (existing.total + stat.nb_etudiants);
        existing.total += stat.nb_etudiants;
        existing.tauxReussite = (existing.tauxReussite + stat.taux_reussite) / 2;
        existing.matieres.push(stat);
      } else {
        deptMap.set(stat.departement, {
          moyenne: stat.moyenne,
          total: stat.nb_etudiants,
          tauxReussite: stat.taux_reussite,
          matieres: [stat],
        });
      }
    });
    
    return Array.from(deptMap.entries()).map(([name, data]) => ({
      name,
      ...data,
    }));
  }, [departementStats]);

  const filteredDepartments = useMemo(() => {
    let result = departments.filter(d => 
      d.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    result.sort((a, b) => {
      const valA = sortField === 'departement' ? a.name : 
                   sortField === 'moyenne' ? a.moyenne : a.tauxReussite;
      const valB = sortField === 'departement' ? b.name : 
                   sortField === 'moyenne' ? b.moyenne : b.tauxReussite;
      
      if (typeof valA === 'string' && typeof valB === 'string') {
        return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return sortAsc ? (valA as number) - (valB as number) : (valB as number) - (valA as number);
    });
    
    return result;
  }, [departments, searchTerm, sortField, sortAsc]);

  const chartData = useMemo(() => {
    const sorted = [...filteredDepartments].sort((a, b) => b.moyenne - a.moyenne).slice(0, 10);
    return {
      labels: sorted.map(d => d.name.length > 15 ? d.name.slice(0, 15) + '...' : d.name),
      values: sorted.map(d => d.moyenne),
    };
  }, [filteredDepartments]);

  const handleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  if (!currentDataset) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        <p>Sélectionnez un dataset pour voir les statistiques par département</p>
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
    <div className="space-y-6 animate-fade-in">
      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Rechercher un département..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input pl-10"
          />
        </div>
      </div>

      {/* Chart */}
      {chartData.labels.length > 0 && (
        <div className="chart-container">
          <BarChart
            labels={chartData.labels}
            values={chartData.values}
            title="Moyennes par Département (Top 10)"
            colorTheme="gradient"
          />
        </div>
      )}

      {/* Table */}
      <div className="bg-card rounded-xl shadow-md border border-border/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th 
                  className="cursor-pointer hover:bg-primary/90"
                  onClick={() => handleSort('departement')}
                >
                  <div className="flex items-center gap-2">
                    Département
                    {sortField === 'departement' && (
                      sortAsc ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                    )}
                  </div>
                </th>
                <th>Étudiants</th>
                <th 
                  className="cursor-pointer hover:bg-primary/90"
                  onClick={() => handleSort('moyenne')}
                >
                  <div className="flex items-center gap-2">
                    Moyenne
                    {sortField === 'moyenne' && (
                      sortAsc ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                    )}
                  </div>
                </th>
                <th 
                  className="cursor-pointer hover:bg-primary/90"
                  onClick={() => handleSort('taux_reussite')}
                >
                  <div className="flex items-center gap-2">
                    Taux Réussite
                    {sortField === 'taux_reussite' && (
                      sortAsc ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                    )}
                  </div>
                </th>
                <th>Matières</th>
              </tr>
            </thead>
            <tbody>
              {filteredDepartments.map((dept) => (
                <React.Fragment key={dept.name}>
                  <tr 
                    className="cursor-pointer"
                    onClick={() => setSelectedDepartement(
                      selectedDepartement === dept.name ? null : dept.name
                    )}
                  >
                    <td className="font-medium">{dept.name}</td>
                    <td>{dept.total}</td>
                    <td>
                      <span className={cn(
                        'font-semibold',
                        dept.moyenne >= 10 ? 'text-success' : 'text-destructive'
                      )}>
                        {dept.moyenne.toFixed(2)}
                      </span>
                    </td>
                    <td>
                      <span className={cn(
                        'px-2 py-1 rounded-full text-xs font-medium',
                        dept.tauxReussite >= 50 
                          ? 'bg-success/10 text-success' 
                          : 'bg-destructive/10 text-destructive'
                      )}>
                        {dept.tauxReussite.toFixed(1)}%
                      </span>
                    </td>
                    <td>{dept.matieres.length}</td>
                  </tr>
                  {selectedDepartement === dept.name && (
                    <tr>
                      <td colSpan={5} className="bg-muted/30 p-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                          {dept.matieres.map((mat, idx) => (
                            <div key={idx} className="bg-card p-3 rounded-lg border border-border">
                              <p className="font-medium text-foreground text-sm">{mat.intitulé_matière}</p>
                              <p className="text-xs text-muted-foreground">{mat.Code_ue}</p>
                              <div className="flex items-center gap-4 mt-2 text-xs">
                                <span>Moy: <strong>{mat.moyenne.toFixed(1)}</strong></span>
                                <span>Réussite: <strong>{mat.taux_reussite}%</strong></span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DepartementTab;
