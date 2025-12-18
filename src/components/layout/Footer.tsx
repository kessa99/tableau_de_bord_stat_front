import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="h-12 bg-card border-t border-border px-6 flex items-center justify-between text-sm text-muted-foreground">
      <div className="flex items-center gap-4">
        <span>© {new Date().getFullYear()} École Polytechnique de Louvain</span>
        <span className="hidden sm:inline">•</span>
        <span className="hidden sm:inline">Analyse des résultats académiques</span>
      </div>
      <div className="flex items-center gap-4">
        <span className="hidden sm:inline">Version 1.0</span>
      </div>
    </footer>
  );
};

export default Footer;
