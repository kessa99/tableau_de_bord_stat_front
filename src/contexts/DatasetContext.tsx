import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { Dataset, getAllDatasets, getGlobalStats, getDepartementStats, GlobalStats, DepartementStat } from '@/lib/api';
import { toast } from 'sonner';

interface DatasetContextType {
  datasets: Dataset[];
  currentDataset: Dataset | null;
  globalStats: GlobalStats | null;
  departementStats: DepartementStat[];
  loading: boolean;
  error: string | null;
  setCurrentDataset: (dataset: Dataset | null) => void;
  refreshDatasets: () => Promise<void>;
  loadDatasetStats: (datasetId: string) => Promise<void>;
}

const DatasetContext = createContext<DatasetContextType | undefined>(undefined);

export const DatasetProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [currentDataset, setCurrentDataset] = useState<Dataset | null>(null);
  const [globalStats, setGlobalStats] = useState<GlobalStats | null>(null);
  const [departementStats, setDepartementStats] = useState<DepartementStat[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshDatasets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getAllDatasets();
      if (response.status === 'succes') {
        setDatasets(response.content || []);
      }
    } catch (err) {
      console.error('Failed to fetch datasets:', err);
      setError('Impossible de charger les datasets');
      toast.error('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadDatasetStats = useCallback(async (datasetId: string) => {
    setLoading(true);
    setError(null);
    try {
      const [globalResponse, deptResponse] = await Promise.all([
        getGlobalStats(datasetId),
        getDepartementStats(datasetId),
      ]);

      if (globalResponse.status === 'succes') {
        setGlobalStats(globalResponse.content);
      }
      if (deptResponse.status === 'succes') {
        setDepartementStats(Array.isArray(deptResponse.content) ? deptResponse.content : []);
      }
    } catch (err) {
      console.error('Failed to load dataset stats:', err);
      setError('Impossible de charger les statistiques');
      toast.error('Erreur lors du chargement des statistiques');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshDatasets();
  }, [refreshDatasets]);

  useEffect(() => {
    if (currentDataset) {
      loadDatasetStats(currentDataset.id);
    }
  }, [currentDataset, loadDatasetStats]);

  return (
    <DatasetContext.Provider
      value={{
        datasets,
        currentDataset,
        globalStats,
        departementStats,
        loading,
        error,
        setCurrentDataset,
        refreshDatasets,
        loadDatasetStats,
      }}
    >
      {children}
    </DatasetContext.Provider>
  );
};

export const useDataset = () => {
  const context = useContext(DatasetContext);
  if (context === undefined) {
    throw new Error('useDataset must be used within a DatasetProvider');
  }
  return context;
};
