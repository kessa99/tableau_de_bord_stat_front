import React from 'react';
import { FileText, Download, RefreshCw, Moon, Sun } from 'lucide-react';
import { useDataset } from '@/contexts/DatasetContext';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface HeaderProps {
  darkMode: boolean;
  toggleDarkMode: () => void;
}

const Header: React.FC<HeaderProps> = ({ darkMode, toggleDarkMode }) => {
  const { currentDataset, refreshDatasets, loading } = useDataset();

  const handleExportPDF = () => {
    toast.info('Export PDF en cours de développement');
  };

  const handleExportCSV = () => {
    toast.info('Export CSV en cours de développement');
  };

  return (
    <header className="h-16 bg-card border-b border-border px-6 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div>
          <h2 className="font-semibold text-foreground">
            {currentDataset ? currentDataset.nom_fichier : 'Aucun dataset sélectionné'}
          </h2>
          {currentDataset && (
            <p className="text-xs text-muted-foreground">
              ID: {currentDataset.id.slice(0, 8)}...
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => refreshDatasets()}
          disabled={loading}
          className="gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Actualiser</span>
        </Button>

        {currentDataset && (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportPDF}
              className="gap-2"
            >
              <FileText className="w-4 h-4" />
              <span className="hidden sm:inline">PDF</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">CSV</span>
            </Button>
          </>
        )}

        <Button
          variant="ghost"
          size="sm"
          onClick={toggleDarkMode}
          className="ml-2"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </Button>
      </div>
    </header>
  );
};

export default Header;
