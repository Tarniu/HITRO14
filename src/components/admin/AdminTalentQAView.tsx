import { useState, useMemo } from 'react';
import { TalentQAProfile, generateMockQATalents } from '../../utils/qaEngine';
import { TalentQAQueueTable } from './qa/TalentQAQueueTable';
import { TalentQADetailView } from './qa/TalentQADetailView';
import { RequestUpdateModal } from './qa/RequestUpdateModal';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import { Button } from '../ui/button';

export function AdminTalentQAView() {
  const [selectedTalent, setSelectedTalent] = useState<TalentQAProfile | null>(null);
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [requestModalMissingId, setRequestModalMissingId] = useState<string | undefined>(undefined);
  
  // In a real app, this would come from an API hook
  const talents = useMemo(() => generateMockQATalents(), []);

  const handleOpenRequestModal = (missingId?: string) => {
    setRequestModalMissingId(missingId);
    setRequestModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col animate-in fade-in duration-300">
      
      {/* Top Bar */}
      <header className="bg-white border-b border-gray-200 h-14 px-6 flex items-center justify-between shrink-0 sticky top-0 z-10">
         <div className="flex items-center gap-4">
             {selectedTalent ? (
                 <Button variant="ghost" size="sm" onClick={() => setSelectedTalent(null)} className="gap-2 text-gray-500">
                    <ArrowLeft className="w-4 h-4" />
                    Back to Queue
                 </Button>
             ) : (
                 <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-blue-100 rounded text-blue-700">
                        <ShieldCheck className="w-4 h-4" />
                    </div>
                    <h1 className="font-bold text-gray-900 text-sm tracking-wide">Talent Ops / QA</h1>
                 </div>
             )}
         </div>
         <div className="text-xs text-gray-400">
            Admin View • Internal Use Only
         </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden relative">
         {selectedTalent ? (
             <TalentQADetailView 
                talent={selectedTalent} 
                onClose={() => setSelectedTalent(null)} 
                onRequestUpdate={handleOpenRequestModal}
             />
         ) : (
             <div className="p-6 max-w-7xl mx-auto h-full overflow-y-auto">
                 <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Quality Assurance Queue</h1>
                    <p className="text-gray-500 text-sm max-w-2xl">
                        Monitor talent profile completeness, resolve gating blockers, and address operational risk flags.
                    </p>
                 </div>
                 
                 <TalentQAQueueTable 
                    talents={talents} 
                    onSelectTalent={setSelectedTalent}
                 />
             </div>
         )}
      </main>

      {/* Modals */}
      {selectedTalent && (
          <RequestUpdateModal 
            isOpen={requestModalOpen}
            onClose={() => setRequestModalOpen(false)}
            talent={selectedTalent}
            preSelectedMissingId={requestModalMissingId}
          />
      )}
    </div>
  );
}