import React, { useState, useEffect } from 'react';
import { DatasetProvider } from '@/contexts/DatasetContext';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import UploadModal from '@/components/upload/UploadModal';
import DashboardTab from '@/components/tabs/DashboardTab';
import DepartementTab from '@/components/tabs/DepartementTab';
import MatiereTab from '@/components/tabs/MatiereTab';
import EnseignantTab from '@/components/tabs/EnseignantTab';
import BulletinTab from '@/components/tabs/BulletinTab';
import TopFlopsTab from '@/components/tabs/TopFlopsTab';
import { LayoutDashboard, Building2, BookOpen, User, GraduationCap, Award } from 'lucide-react';
import { cn } from '@/lib/utils';

type TabType = 'dashboard' | 'departement' | 'matiere' | 'enseignant' | 'bulletin' | 'topflops';

const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: 'departement', label: 'Départements', icon: <Building2 className="w-4 h-4" /> },
  { id: 'matiere', label: 'Matières', icon: <BookOpen className="w-4 h-4" /> },
  { id: 'enseignant', label: 'Enseignants', icon: <User className="w-4 h-4" /> },
  { id: 'bulletin', label: 'Bulletin', icon: <GraduationCap className="w-4 h-4" /> },
  { id: 'topflops', label: 'Top & Flops', icon: <Award className="w-4 h-4" /> },
];

const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [showUpload, setShowUpload] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardTab />;
      case 'departement':
        return <DepartementTab />;
      case 'matiere':
        return <MatiereTab />;
      case 'enseignant':
        return <EnseignantTab />;
      case 'bulletin':
        return <BulletinTab />;
      case 'topflops':
        return <TopFlopsTab />;
      default:
        return <DashboardTab />;
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar onUploadClick={() => setShowUpload(true)} />
      
      <div className="flex-1 flex flex-col min-w-0">
        <Header darkMode={darkMode} toggleDarkMode={() => setDarkMode(!darkMode)} />
        
        <main className="flex-1 overflow-auto">
          {/* Tabs */}
          <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border px-6 py-3">
            <div className="flex gap-2 overflow-x-auto scrollbar-thin">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'tab-button flex items-center gap-2 whitespace-nowrap',
                    activeTab === tab.id ? 'tab-button-active' : 'tab-button-inactive'
                  )}
                >
                  {tab.icon}
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {renderTab()}
          </div>
        </main>
        
        <Footer />
      </div>

      <UploadModal isOpen={showUpload} onClose={() => setShowUpload(false)} />
    </div>
  );
};

const Index: React.FC = () => {
  return (
    <DatasetProvider>
      <Dashboard />
    </DatasetProvider>
  );
};

export default Index;
