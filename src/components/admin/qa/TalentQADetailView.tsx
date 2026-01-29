import { TalentQAProfile } from '../../utils/qaEngine';
import { AlertCircle, CheckCircle2, AlertTriangle, ExternalLink, Calendar, Link as LinkIcon, Briefcase } from 'lucide-react';
import { Button } from '../../ui/button';

interface TalentQADetailViewProps {
  talent: TalentQAProfile;
  onClose: () => void;
  onRequestUpdate: (missingId?: string) => void;
}

export function TalentQADetailView({ talent, onClose, onRequestUpdate }: TalentQADetailViewProps) {
  
  return (
    <div className="h-full flex flex-col md:grid md:grid-cols-12 gap-6 p-6 overflow-y-auto">
      
      {/* LEFT COLUMN: SNAPSHOT (4 cols) */}
      <div className="md:col-span-4 space-y-6">
        
        {/* Identity Card */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
           <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center text-xl font-bold text-gray-500">
                {talent.avatarUrl ? <img src={talent.avatarUrl} className="w-full h-full rounded-full object-cover"/> : talent.name.charAt(0)}
              </div>
              <div>
                <h2 className="font-bold text-lg text-gray-900 leading-tight">{talent.name}</h2>
                <p className="text-sm text-gray-500">{talent.role} • {talent.city}</p>
                <div className="mt-1 flex gap-2">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 font-medium">
                        {talent.level}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        talent.gatingStatus === 'eligible' ? 'bg-green-100 text-green-700' :
                        talent.gatingStatus === 'hard-gated' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                        {talent.gatingStatus.replace('-', ' ').toUpperCase()}
                    </span>
                </div>
              </div>
           </div>

           <div className="space-y-4 pt-4 border-t border-gray-100">
              {/* Completeness */}
              <div>
                 <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-500">Completeness</span>
                    <span className="font-bold text-gray-900">{talent.completenessScore}%</span>
                 </div>
                 <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${
                        talent.completenessScore >= 90 ? 'bg-green-500' : 
                        talent.completenessScore >= 50 ? 'bg-amber-500' : 'bg-red-500'
                    }`} style={{ width: `${talent.completenessScore}%` }} />
                 </div>
              </div>

              {/* Quick Statuses */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                 <div className="flex justify-between p-2 bg-gray-50 rounded">
                    <span className="text-gray-500">Payout</span>
                    {talent.payoutReady ? <CheckCircle2 className="w-3.5 h-3.5 text-green-600"/> : <AlertCircle className="w-3.5 h-3.5 text-red-500"/>}
                 </div>
                 <div className="flex justify-between p-2 bg-gray-50 rounded">
                    <span className="text-gray-500">Legal</span>
                    {talent.legalConsents ? <CheckCircle2 className="w-3.5 h-3.5 text-green-600"/> : <AlertCircle className="w-3.5 h-3.5 text-red-500"/>}
                 </div>
                 <div className="flex justify-between p-2 bg-gray-50 rounded">
                    <span className="text-gray-500">Mentorship</span>
                    <span className="font-medium text-gray-700">{talent.mentorOptIn ? 'Opt-in' : 'No'}</span>
                 </div>
                 <div className="flex justify-between p-2 bg-gray-50 rounded">
                    <span className="text-gray-500">Demo Mode</span>
                    <span className="font-medium text-gray-700">{talent.hasDemoMode ? 'Used' : 'Not yet'}</span>
                 </div>
              </div>
           </div>
        </div>

        {/* Stats Preview */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <h3 className="text-xs font-bold uppercase text-gray-400 mb-4">Performance Stats</h3>
            <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                    <span className="text-gray-600">SLA Response</span>
                    <span className={`font-mono ${talent.stats.slaResponse < 80 ? 'text-red-600 font-bold' : 'text-gray-900'}`}>{talent.stats.slaResponse}%</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-gray-600">On-time Delivery</span>
                    <span className="font-mono text-gray-900">{talent.stats.onTimeDelivery}%</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-gray-600">Decline Rate</span>
                    <span className={`font-mono ${talent.stats.declineRate > 30 ? 'text-amber-600 font-bold' : 'text-gray-900'}`}>{talent.stats.declineRate}%</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-gray-50">
                    <span className="text-gray-600">No-shows (All time)</span>
                    <span className={`font-mono ${talent.stats.noShows > 0 ? 'text-red-600 font-bold' : 'text-gray-900'}`}>{talent.stats.noShows}</span>
                </div>
            </div>
        </div>
        
        <div className="text-center">
             <Button variant="ghost" onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xs">Back to Queue</Button>
        </div>

      </div>

      {/* RIGHT COLUMN: ACTIONS PANEL (8 cols) */}
      <div className="md:col-span-8 space-y-6">
         
         {/* Missing Items & Actions */}
         <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
               <h3 className="font-bold text-gray-900">Missing Items Checklist</h3>
               <span className="text-xs font-medium text-gray-500">{talent.missingItems.length} items remaining</span>
            </div>
            
            {talent.missingItems.length === 0 ? (
                <div className="p-8 text-center">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <CheckCircle2 className="w-6 h-6 text-green-600" />
                    </div>
                    <h4 className="font-bold text-gray-900">All Clear!</h4>
                    <p className="text-sm text-gray-500 mt-1">This talent has a complete profile.</p>
                </div>
            ) : (
                <div className="divide-y divide-gray-100">
                    {talent.missingItems.map(item => (
                        <div key={item.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                            <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg ${item.isHardGate ? 'bg-red-50' : 'bg-amber-50'}`}>
                                    {item.type === 'availability' && <Calendar className={`w-4 h-4 ${item.isHardGate ? 'text-red-500' : 'text-amber-500'}`} />}
                                    {item.type === 'portfolio' && <LinkIcon className={`w-4 h-4 ${item.isHardGate ? 'text-red-500' : 'text-amber-500'}`} />}
                                    {item.type === 'payout' && <Briefcase className={`w-4 h-4 ${item.isHardGate ? 'text-red-500' : 'text-amber-500'}`} />}
                                    {item.type === 'legal' && <AlertTriangle className={`w-4 h-4 ${item.isHardGate ? 'text-red-500' : 'text-amber-500'}`} />}
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h5 className="font-medium text-sm text-gray-900">{item.label}</h5>
                                        {item.isHardGate && <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-bold">HARD GATE</span>}
                                    </div>
                                    <p className="text-xs text-gray-500">
                                        {item.isHardGate ? 'Blocks payments/offers' : 'Limits matching quality'}
                                    </p>
                                </div>
                            </div>
                            <Button size="sm" variant="outline" onClick={() => onRequestUpdate(item.id)}>
                                Request Update
                            </Button>
                        </div>
                    ))}
                </div>
            )}
            
            {talent.missingItems.length > 0 && (
                <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end">
                    <Button onClick={() => onRequestUpdate()}>
                        Request All Updates
                    </Button>
                </div>
            )}
         </div>

         {/* Risk Flags */}
         <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
               <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-orange-500" />
                  Risk Flags
               </h3>
               {talent.riskFlags.length === 0 && (
                   <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded">No Active Risks</span>
               )}
            </div>

            {talent.riskFlags.length > 0 && (
                <div className="divide-y divide-gray-100">
                    {talent.riskFlags.map(flag => (
                        <div key={flag.id} className="p-4 flex items-start gap-4">
                            <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                                flag.severity === 'high' ? 'bg-red-500' : 
                                flag.severity === 'medium' ? 'bg-orange-500' : 'bg-yellow-500'
                            }`} />
                            <div className="flex-1">
                                <h4 className="text-sm font-bold text-gray-900">{flag.label}</h4>
                                <p className="text-sm text-gray-600 mt-1">{flag.description}</p>
                                <div className="mt-2 flex items-center gap-3">
                                    <span className="text-xs text-gray-400">Detected: {flag.detectedAt.toLocaleDateString()}</span>
                                    <button className="text-xs text-blue-600 font-medium hover:underline">View Audit Log</button>
                                </div>
                            </div>
                            <div className="flex flex-col gap-2">
                                <Button size="sm" variant="ghost" className="text-gray-500 h-8 text-xs">Ignore</Button>
                                <Button size="sm" variant="outline" className="h-8 text-xs">Resolve</Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            
            {talent.riskFlags.length === 0 && (
                <div className="p-8 text-center text-sm text-gray-400">
                    No risk flags detected. This talent has a healthy operational profile.
                </div>
            )}
         </div>

         {/* Admin Controls */}
         <div className="grid grid-cols-2 gap-4">
             <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                 <h4 className="text-xs font-bold uppercase text-gray-500 mb-3">Management</h4>
                 <div className="flex flex-col gap-2">
                     <Button variant="outline" className="justify-start">Assign Mentor Review</Button>
                     <Button variant="outline" className="justify-start">Open Public Profile <ExternalLink className="w-3 h-3 ml-2"/></Button>
                 </div>
             </div>
             <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                 <h4 className="text-xs font-bold uppercase text-gray-500 mb-3">Restrictions</h4>
                 <div className="flex flex-col gap-2">
                     <Button variant="outline" className="justify-start text-red-600 hover:text-red-700 hover:bg-red-50">Limit Offers (Temp)</Button>
                     <Button variant="outline" className="justify-start text-red-600 hover:text-red-700 hover:bg-red-50">Hard Gate Account</Button>
                 </div>
             </div>
         </div>

      </div>
    </div>
  );
}