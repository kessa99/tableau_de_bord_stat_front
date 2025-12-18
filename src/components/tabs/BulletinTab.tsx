import React, { useState } from 'react';
import { Search, User, GraduationCap, Award, TrendingUp } from 'lucide-react';
import { useDataset } from '@/contexts/DatasetContext';
import { getStudentReport, StudentBulletin } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const BulletinTab: React.FC = () => {
  const { currentDataset } = useDataset();
  const [studentId, setStudentId] = useState('');
  const [bulletin, setBulletin] = useState<StudentBulletin | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!currentDataset || !studentId.trim()) {
      toast.error('Veuillez entrer un ID étudiant');
      return;
    }
    
    setLoading(true);
    
    try {
      const response = await getStudentReport(currentDataset.id, studentId.trim());
      if (response.status === 'succes') {
        setBulletin(response.content);
        toast.success('Bulletin trouvé !');
      }
    } catch (error) {
      console.error('Failed to fetch student report:', error);
      toast.error('Étudiant non trouvé ou erreur serveur');
      setBulletin(null);
    } finally {
      setLoading(false);
    }
  };

  if (!currentDataset) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        <GraduationCap className="w-16 h-16 mx-auto mb-4 opacity-50" />
        <p>Sélectionnez un dataset pour rechercher un bulletin</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Search */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Entrer l'ID de l'étudiant (ex: 735674)"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            className="search-input pl-10"
          />
        </div>
        <Button onClick={handleSearch} disabled={loading}>
          {loading ? (
            <div className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Search className="w-4 h-4 mr-2" />
              Rechercher
            </>
          )}
        </Button>
      </div>

      {bulletin && (
        <div className="space-y-6">
          {/* Student Info */}
          <div className="stat-card">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <GraduationCap className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground">Étudiant #{bulletin.etudiant_id}</h3>
                  <p className="text-muted-foreground">Bulletin de notes</p>
                </div>
              </div>
              <div className="flex gap-6">
                <div className="text-center">
                  <p className={cn(
                    'text-3xl font-bold',
                    bulletin.moyenne >= 10 ? 'text-success' : 'text-destructive'
                  )}>
                    {bulletin.moyenne.toFixed(2)}
                  </p>
                  <p className="text-xs text-muted-foreground">Moyenne</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-accent">{bulletin.credits_reussis}</p>
                  <p className="text-xs text-muted-foreground">Crédits</p>
                </div>
              </div>
            </div>
          </div>

          {/* Bulletin Table */}
          <div className="bg-card rounded-xl shadow-md border border-border/50 overflow-hidden">
            <div className="p-4 border-b border-border">
              <h4 className="font-semibold text-foreground">Notes par Matière</h4>
            </div>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Matière</th>
                    <th>Enseignant</th>
                    <th>Note</th>
                    <th>Résultat</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(bulletin.bulletin).flatMap(([matiere, enseignants]) =>
                    Object.entries(enseignants).map(([enseignant, note], idx) => (
                      <tr key={`${matiere}-${enseignant}-${idx}`}>
                        <td className="font-medium">{matiere}</td>
                        <td className="text-muted-foreground">{enseignant}</td>
                        <td>
                          <span className={cn(
                            'font-semibold',
                            note >= 10 ? 'text-success' : 'text-destructive'
                          )}>
                            {note.toFixed(2)}/20
                          </span>
                        </td>
                        <td>
                          {note >= 10 ? (
                            <span className="badge-success">Validé</span>
                          ) : (
                            <span className="badge-danger">Non validé</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Rankings */}
          {bulletin.classements && bulletin.classements.length > 0 && (
            <div className="bg-card rounded-xl shadow-md border border-border/50 overflow-hidden">
              <div className="p-4 border-b border-border flex items-center gap-2">
                <Award className="w-5 h-5 text-primary" />
                <h4 className="font-semibold text-foreground">Classements par Matière</h4>
              </div>
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Matière</th>
                      <th>Note</th>
                      <th>Classement</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bulletin.classements.map((ranking, idx) => (
                      <tr key={idx}>
                        <td className="font-medium">{ranking.matiere}</td>
                        <td>
                          <span className={cn(
                            'font-semibold',
                            ranking.note >= 10 ? 'text-success' : 'text-destructive'
                          )}>
                            {ranking.note.toFixed(2)}
                          </span>
                        </td>
                        <td>
                          <span className="flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-accent" />
                            {ranking.classement}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {!bulletin && !loading && (
        <div className="text-center py-20 text-muted-foreground">
          <GraduationCap className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg font-medium">Rechercher un bulletin</p>
          <p className="text-sm mt-1">Entrez l'ID d'un étudiant pour afficher son bulletin</p>
        </div>
      )}
    </div>
  );
};

export default BulletinTab;
