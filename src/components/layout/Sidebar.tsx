import React, { useState } from 'react';
import { Database, Upload, ChevronLeft, ChevronRight, FileSpreadsheet, Trash2 } from 'lucide-react';
import { useDataset } from '@/contexts/DatasetContext';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface SidebarProps {
  onUploadClick: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onUploadClick }) => {
  const { datasets, currentDataset, setCurrentDataset, loading } = useDataset();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        'h-screen bg-sidebar text-sidebar-foreground flex flex-col transition-all duration-300 ease-in-out',
        collapsed ? 'w-16' : 'w-72'
      )}
    >
      {/* Header */}
      <div className="p-4 border-b border-sidebar-border flex items-center justify-between">
        {!collapsed && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-sidebar-primary flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-lg">EPL Analytics</h1>
              <p className="text-xs text-sidebar-foreground/70">Tableau de bord</p>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-full flex justify-center">
            <div className="w-10 h-10 rounded-lg bg-sidebar-primary flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
          </div>
        )}
      </div>

      {/* Upload Button */}
      <div className="p-3">
        <button
          onClick={onUploadClick}
          className={cn(
            'w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-sidebar-primary text-sidebar-primary-foreground font-medium transition-all hover:opacity-90',
            collapsed && 'justify-center px-2'
          )}
        >
          <Upload className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span>Importer CSV</span>}
        </button>
      </div>

      {/* Datasets List */}
      <div className="flex-1 overflow-y-auto px-3 py-2">
        {!collapsed && (
          <p className="text-xs uppercase tracking-wider text-sidebar-foreground/50 mb-3 px-2">
            Datasets ({datasets.length})
          </p>
        )}
        
        {loading && !datasets.length ? (
          <div className="flex items-center justify-center py-8">
            <div className="w-6 h-6 border-2 border-sidebar-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="space-y-1">
            {datasets.map((dataset) => (
              <button
                key={dataset.id}
                onClick={() => setCurrentDataset(dataset)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-left group',
                  currentDataset?.id === dataset.id
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'hover:bg-sidebar-accent/50 text-sidebar-foreground/80'
                )}
              >
                <FileSpreadsheet className="w-4 h-4 flex-shrink-0" />
                {!collapsed && (
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{dataset.nom_fichier}</p>
                    <p className="text-xs text-sidebar-foreground/50">
                      {format(new Date(dataset.data_upload), 'dd MMM yyyy', { locale: fr })}
                    </p>
                  </div>
                )}
              </button>
            ))}
          </div>
        )}

        {!loading && !datasets.length && !collapsed && (
          <div className="text-center py-8 text-sidebar-foreground/50">
            <FileSpreadsheet className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Aucun dataset</p>
            <p className="text-xs mt-1">Importez un fichier CSV</p>
          </div>
        )}
      </div>

      {/* Collapse Toggle */}
      <div className="p-3 border-t border-sidebar-border">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg hover:bg-sidebar-accent/50 transition-colors text-sidebar-foreground/70"
        >
          {collapsed ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <>
              <ChevronLeft className="w-5 h-5" />
              <span className="text-sm">Réduire</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
