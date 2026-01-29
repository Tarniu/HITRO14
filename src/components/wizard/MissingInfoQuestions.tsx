import { useState } from 'react';

type MissingField = { key: string; question: string; impactScore: number; options?: string[] };

export function MissingInfoQuestions({ fields, onSubmit, onCancel }: { fields: MissingField[]; onSubmit: (answers: Record<string, any>) => void; onCancel?: () => void }) {
  const [answers, setAnswers] = useState<Record<string, any>>({});

  const handleChange = (key: string, val: any) => {
    setAnswers(prev => ({ ...prev, [key]: val }));
  };

  return (
    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded">
      <h4 className="text-sm text-yellow-900 mb-2">Dokończ kilka informacji</h4>
      <div className="space-y-3">
        {fields.map(f => (
          <div key={f.key}>
            <p className="text-sm text-yellow-800 mb-1">{f.question}</p>
            {f.options && f.options.length > 0 ? (
              <div className="flex gap-2">
                {f.options.map(opt => (
                  <button key={opt} className="px-2 py-1 bg-white border rounded text-sm" onClick={() => handleChange(f.key, opt)}>
                    {opt}
                  </button>
                ))}
              </div>
            ) : (
              <input className="w-full p-2 border rounded" placeholder="Odpowiedź" value={answers[f.key] || ''} onChange={e => handleChange(f.key, e.target.value)} />
            )}
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-2 justify-end">
        <button className="px-3 py-1 bg-gray-100 rounded" onClick={() => onCancel?.()}>Anuluj</button>
        <button className="px-3 py-1 bg-yellow-600 text-white rounded" onClick={() => onSubmit(answers)}>Zapisz i kontynuuj</button>
      </div>
    </div>
  );
}
