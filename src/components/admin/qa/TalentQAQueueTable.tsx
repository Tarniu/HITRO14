import { TalentQAProfile } from '../../utils/qaEngine';
import { AlertCircle, CheckCircle2, MoreHorizontal, Filter, ArrowUpRight } from 'lucide-react';
import { Button } from '../../ui/button';

interface TalentQAQueueTableProps {
  talents: TalentQAProfile[];
  onSelectTalent: (talent: TalentQAProfile) => void;
}

export function TalentQAQueueTable({ talents, onSelectTalent }: TalentQAQueueTableProps) {
  
  return (
    <div className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden">
      {/* Header / Filters */}
      <div className="p-4 border-b border-gray-200 flex flex-wrap gap-4 justify-between items-center bg-gray-50/50">
        <div className="flex items-center gap-2">
            <h2 className="font-bold text-gray-900">Talent QA Queue</h2>
            <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs font-medium">{talents.length}</span>
        </div>
        
        <div className="flex items-center gap-2">
           <Button variant="outline" size="sm" className="h-8 text-xs gap-1 bg-white">
             <Filter className="w-3 h-3" />
             Filter
           </Button>
           <select className="h-8 text-xs border-gray-200 rounded-md bg-white px-2 outline-none focus:ring-1 focus:ring-blue-500">
             <option>Highest Risk First</option>
             <option>Lowest Completeness</option>
             <option>Newest Updates</option>
           </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-xs uppercase tracking-wider">Talent</th>
              <th className="px-4 py-3 text-xs uppercase tracking-wider w-40">Completeness</th>
              <th className="px-4 py-3 text-xs uppercase tracking-wider">Missing Items</th>
              <th className="px-4 py-3 text-xs uppercase tracking-wider">Gate Status</th>
              <th className="px-4 py-3 text-xs uppercase tracking-wider">Risks</th>
              <th className="px-4 py-3 text-xs uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
             {talents.map(talent => (
               <tr key={talent.id} className="hover:bg-gray-50/50 transition-colors group cursor-pointer" onClick={() => onSelectTalent(talent)}>
                 <td className="px-4 py-3">
                   <div className="flex items-center gap-3">
                     <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">
                        {talent.avatarUrl ? <img src={talent.avatarUrl} className="w-full h-full rounded-full object-cover"/> : talent.name.charAt(0)}
                     </div>
                     <div>
                       <div className="font-medium text-gray-900">{talent.name}</div>
                       <div className="text-xs text-gray-500">{talent.role} • {talent.city}</div>
                     </div>
                   </div>
                 </td>
                 
                 <td className="px-4 py-3">
                   <div className="flex flex-col gap-1">
                     <div className="flex justify-between text-xs">
                       <span className="font-medium">{talent.completenessScore}%</span>
                     </div>
                     <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                       <div 
                         className={`h-full rounded-full ${
                           talent.completenessScore >= 90 ? 'bg-green-500' : 
                           talent.completenessScore >= 50 ? 'bg-amber-500' : 'bg-red-500'
                         }`}
                         style={{ width: `${talent.completenessScore}%` }}
                       />
                     </div>
                   </div>
                 </td>

                 <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                        {talent.missingItems.slice(0, 2).map(item => (
                            <span key={item.id} className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] border ${
                                item.isHardGate 
                                  ? 'bg-red-50 text-red-700 border-red-100' 
                                  : 'bg-gray-50 text-gray-600 border-gray-200'
                            }`}>
                                {item.type === 'availability' && '📅 '}
                                {item.type === 'payout' && '💰 '}
                                {item.type === 'portfolio' && '🔗 '}
                                {item.label}
                            </span>
                        ))}
                        {talent.missingItems.length > 2 && (
                            <span className="text-[10px] text-gray-400 pl-1">+{talent.missingItems.length - 2} more</span>
                        )}
                        {talent.missingItems.length === 0 && (
                            <span className="text-[10px] text-gray-400 italic">None</span>
                        )}
                    </div>
                 </td>

                 <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${
                        talent.gatingStatus === 'hard-gated' ? 'bg-red-50 text-red-700 border-red-100' :
                        talent.gatingStatus === 'soft-gated' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                        'bg-green-50 text-green-700 border-green-100'
                    }`}>
                        {talent.gatingStatus === 'hard-gated' && <AlertCircle className="w-3 h-3 mr-1"/>}
                        {talent.gatingStatus === 'soft-gated' && <AlertCircle className="w-3 h-3 mr-1"/>}
                        {talent.gatingStatus === 'eligible' && <CheckCircle2 className="w-3 h-3 mr-1"/>}
                        {talent.gatingStatus === 'hard-gated' ? 'Hard Gate' : 
                         talent.gatingStatus === 'soft-gated' ? 'Soft Gate' : 'Eligible'}
                    </span>
                 </td>

                 <td className="px-4 py-3">
                    {talent.riskFlags.length > 0 ? (
                        <div className="flex -space-x-1">
                            {talent.riskFlags.map(flag => (
                                <div key={flag.id} className={`w-5 h-5 rounded-full flex items-center justify-center border border-white text-[10px] font-bold text-white ${
                                    flag.severity === 'high' ? 'bg-red-500' :
                                    flag.severity === 'medium' ? 'bg-orange-500' : 'bg-yellow-500'
                                }`} title={flag.label}>
                                    !
                                </div>
                            ))}
                        </div>
                    ) : (
                        <span className="text-xs text-gray-400">-</span>
                    )}
                 </td>

                 <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50" onClick={(e) => {
                            e.stopPropagation();
                            onSelectTalent(talent);
                        }}>
                            Review
                        </Button>
                        <Button size="sm" variant="outline" className="h-7 w-7 p-0 rounded-full">
                            <MoreHorizontal className="w-3 h-3" />
                        </Button>
                    </div>
                 </td>
               </tr>
             ))}
             
             {talents.length === 0 && (
                <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-gray-500">
                        <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-green-500 opacity-50" />
                        No flagged talents — all good.
                    </td>
                </tr>
             )}
          </tbody>
        </table>
      </div>
    </div>
  );
}