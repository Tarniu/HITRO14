import { useState } from 'react';
import { Button } from '../../ui/button';
import { Clock, PlayCircle, Shield, UserPlus, CheckCircle2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../../ui/dialog';
import { useI18n } from '../../contexts/I18nContext';

// 1. AVAILABILITY TEMPLATES (Quick Fill)
export function AvailabilityTemplateChips({ onApply }: { onApply: (type: 'weekdays' | 'evenings' | 'weekends') => void }) {
    const { language } = useI18n();
    return (
        <div className="flex gap-2 mb-4">
            <Button variant="outline" size="sm" onClick={() => onApply('weekdays')} className="text-xs h-7 gap-1.5 bg-white">
                <Clock className="w-3 h-3 text-blue-500" />
                {language === 'pl' ? 'Pn-Pt 9-17' : 'Weekdays 9-5'}
            </Button>
            <Button variant="outline" size="sm" onClick={() => onApply('evenings')} className="text-xs h-7 gap-1.5 bg-white">
                <Clock className="w-3 h-3 text-purple-500" />
                {language === 'pl' ? 'Wieczory' : 'Evenings'}
            </Button>
            <Button variant="outline" size="sm" onClick={() => onApply('weekends')} className="text-xs h-7 gap-1.5 bg-white">
                <Clock className="w-3 h-3 text-green-500" />
                {language === 'pl' ? 'Weekendy' : 'Weekends'}
            </Button>
        </div>
    );
}

// 2. DEMO MODE CTA (For Step 10)
export function DemoModeCTA({ onStart }: { onStart: () => void }) {
    const { language } = useI18n();
    return (
        <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100 p-4 rounded-xl flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                    <PlayCircle className="w-5 h-5" />
                </div>
                <div>
                    <h4 className="font-bold text-indigo-900 text-sm">
                        {language === 'pl' ? 'Symulacja projektu (Demo)' : 'Simulate Project (Demo)'}
                    </h4>
                    <p className="text-xs text-indigo-700 opacity-80">
                        {language === 'pl' ? 'Zobacz jak wygląda oferta i zadania bez ryzyka.' : 'See how offers and tasks look risk-free.'}
                    </p>
                </div>
            </div>
            <Button size="sm" variant="outline" onClick={onStart} className="bg-white hover:bg-indigo-50 text-indigo-600 border-indigo-200">
                {language === 'pl' ? 'Uruchom demo' : 'Start Demo'}
            </Button>
        </div>
    );
}

// 3. CONSTRAINT SELECTOR (Self-declare)
export function ConstraintSelector({ constraints, onChange }: { constraints: string[], onChange: (c: string[]) => void }) {
    const { language } = useI18n();
    const options = [
        { id: 'no_voice', label: language === 'pl' ? 'Bez nagrań głosowych' : 'No voice recording' },
        { id: 'remote_only', label: language === 'pl' ? 'Tylko zdalnie' : 'Remote only' },
        { id: 'no_overnight', label: language === 'pl' ? 'Bez noclegów' : 'No overnight travel' },
        { id: 'max_rush', label: language === 'pl' ? 'Limit zadań Rush' : 'Max rush/week' }
    ];

    const toggle = (id: string) => {
        if (constraints.includes(id)) onChange(constraints.filter(c => c !== id));
        else onChange([...constraints, id]);
    };

    return (
        <div className="space-y-2 mb-6">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-gray-400" />
                {language === 'pl' ? 'Ograniczenia (opcjonalne)' : 'Constraints (Optional)'}
            </label>
            <div className="flex flex-wrap gap-2">
                {options.map(opt => (
                    <button
                        key={opt.id}
                        type="button"
                        onClick={() => toggle(opt.id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                            constraints.includes(opt.id)
                                ? 'bg-gray-800 text-white border-gray-800'
                                : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                        }`}
                    >
                        {opt.label}
                    </button>
                ))}
            </div>
            <p className="text-[10px] text-gray-400">
                {language === 'pl' ? 'Pomoże nam to lepiej dobierać oferty.' : 'Helps us match you with better offers.'}
            </p>
        </div>
    );
}

// 4. MENTOR TOGGLE
export function MentorToggle({ checked, onChange }: { checked: boolean, onChange: (v: boolean) => void }) {
    const { language } = useI18n();
    return (
        <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg border border-purple-100 mb-6">
            <div className="p-2 bg-purple-100 rounded-full text-purple-600">
                <UserPlus className="w-4 h-4" />
            </div>
            <div className="flex-1">
                <h4 className="text-sm font-bold text-gray-900">
                    {language === 'pl' ? 'Chcę wsparcia mentora' : 'I want a mentor'}
                </h4>
                <p className="text-xs text-gray-600">
                    {language === 'pl' ? 'Dla trudniejszych zadań (zmniejsza ryzyko poprawek).' : 'For difficult tasks (reduces rework risk).'}
                </p>
            </div>
            <div className="relative inline-flex items-center cursor-pointer" onClick={() => onChange(!checked)}>
                <input type="checkbox" className="sr-only peer" checked={checked} readOnly />
                <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
            </div>
        </div>
    );
}

// 5. LOCALIZED LEGAL TERMS PREVIEW
export function LegalTermsPreview() {
    const { language } = useI18n();
    const [open, setOpen] = useState(false);

    return (
        <>
            <button 
                type="button" 
                onClick={() => setOpen(true)}
                className="text-xs text-blue-600 hover:underline flex items-center gap-1 mt-2"
            >
                {language === 'pl' ? 'Zobacz przykłady pól eksploatacji' : 'View usage rights examples'}
            </button>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{language === 'pl' ? 'Pola eksploatacji' : 'Usage Rights Examples'}</DialogTitle>
                        <DialogDescription>
                            {language === 'pl' ? 'Gdzie klient może wykorzystać Twoją pracę.' : 'Where the client can use your work.'}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3 py-2">
                        <div className="p-3 bg-gray-50 rounded text-sm">
                            <span className="font-bold block text-gray-900">Digital / Social</span>
                            <span className="text-gray-600 text-xs">Youtube, Instagram, TikTok, Website. Bez limitu terytorialnego.</span>
                        </div>
                         <div className="p-3 bg-gray-50 rounded text-sm">
                            <span className="font-bold block text-gray-900">Internal Use</span>
                            <span className="text-gray-600 text-xs">Szkolenia, prezentacje, intranet.</span>
                        </div>
                        <div className="p-3 bg-gray-50 rounded text-sm">
                            <span className="font-bold block text-gray-900">Broadcasting (TV/Cinema)</span>
                            <span className="text-gray-600 text-xs">Zwykle wymaga dodatkowej licencji (Extra fee).</span>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
