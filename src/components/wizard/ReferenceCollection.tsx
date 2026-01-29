import { Plus, X, Link as LinkIcon, Upload, Image as ImageIcon, Video } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { useState } from 'react';
import { Reference } from '../OrderWizardV3';

type ReferenceCollectionProps = {
  references: Reference[];
  onAddReference: (reference: Reference) => void;
  onRemoveReference: (id: string) => void;
};

export function ReferenceCollection({ references, onAddReference, onRemoveReference }: ReferenceCollectionProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newReferenceType, setNewReferenceType] = useState<'url' | 'upload'>('url');
  const [newReferenceUrl, setNewReferenceUrl] = useState('');
  const [newReferenceTitle, setNewReferenceTitle] = useState('');
  const [newReferenceDescription, setNewReferenceDescription] = useState('');

  const handleAddReference = () => {
    if (!newReferenceTitle.trim()) {
      alert('Please enter a title for the reference');
      return;
    }

    if (newReferenceType === 'url' && !newReferenceUrl.trim()) {
      alert('Please enter a URL for the reference');
      return;
    }

    const newReference: Reference = {
      id: `ref_${Date.now()}`,
      type: newReferenceType,
      url: newReferenceUrl,
      thumbnail: newReferenceType === 'url' ? getThumbnailFromUrl(newReferenceUrl) : undefined,
      title: newReferenceTitle,
      description: newReferenceDescription
    };

    onAddReference(newReference);

    // Reset form
    setNewReferenceUrl('');
    setNewReferenceTitle('');
    setNewReferenceDescription('');
    setShowAddForm(false);
  };

  const getThumbnailFromUrl = (url: string): string | undefined => {
    // Simple logic to get thumbnails from common video platforms
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      const videoId = extractYouTubeId(url);
      return videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : undefined;
    }
    if (url.includes('vimeo.com')) {
      return 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=400';
    }
    return undefined;
  };

  const extractYouTubeId = (url: string): string | null => {
    const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[7].length === 11 ? match[7] : null;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-purple-100 mb-4">
          <ImageIcon className="w-8 h-8 text-purple-600" />
        </div>
        <h3 className="text-2xl text-gray-900 mb-2">Referencje wizualne</h3>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Dodaj linki do inspirujących materiałów – filmy, zdjęcia, strony web. 
          To pomoże nam lepiej zrozumieć Twoją wizję projektu.
        </p>
      </div>

      {/* References Grid */}
      {references.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {references.map((reference) => (
            <Card key={reference.id} className="p-4 relative group">
              <button
                onClick={() => onRemoveReference(reference.id)}
                className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
              >
                <X className="w-4 h-4" />
              </button>

              {reference.thumbnail && (
                <div className="w-full h-32 bg-gray-100 rounded-lg mb-3 overflow-hidden">
                  <img
                    src={reference.thumbnail}
                    alt={reference.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="flex items-start gap-2 mb-2">
                {reference.type === 'url' ? (
                  <LinkIcon className="w-4 h-4 text-blue-600 mt-1 flex-shrink-0" />
                ) : (
                  <Upload className="w-4 h-4 text-green-600 mt-1 flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="text-gray-900 truncate">{reference.title}</h4>
                  {reference.url && (
                    <a
                      href={reference.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:underline truncate block"
                    >
                      {reference.url}
                    </a>
                  )}
                </div>
              </div>

              {reference.description && (
                <p className="text-sm text-gray-600 line-clamp-2">{reference.description}</p>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Add Reference Button / Form */}
      {!showAddForm ? (
        <div className="flex justify-center">
          <Button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Dodaj referencję
          </Button>
        </div>
      ) : (
        <Card className="p-6">
          <h4 className="text-lg text-gray-900 mb-4">Nowa referencja</h4>

          {/* Type Selection */}
          <div className="flex gap-3 mb-4">
            <button
              onClick={() => setNewReferenceType('url')}
              className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border-2 transition-colors ${
                newReferenceType === 'url'
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <LinkIcon className="w-5 h-5" />
              Link URL
            </button>
            <button
              onClick={() => setNewReferenceType('upload')}
              className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border-2 transition-colors ${
                newReferenceType === 'upload'
                  ? 'border-green-600 bg-green-50 text-green-700'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <Upload className="w-5 h-5" />
              Upload pliku
            </button>
          </div>

          {/* URL Input */}
          {newReferenceType === 'url' && (
            <div className="mb-4">
              <label className="block text-sm text-gray-700 mb-2">URL</label>
              <input
                type="url"
                value={newReferenceUrl}
                onChange={(e) => setNewReferenceUrl(e.target.value)}
                placeholder="https://youtube.com/watch?v=..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                Obsługujemy linki z YouTube, Vimeo, oraz inne URL
              </p>
            </div>
          )}

          {/* Title Input */}
          <div className="mb-4">
            <label className="block text-sm text-gray-700 mb-2">Tytuł</label>
            <input
              type="text"
              value={newReferenceTitle}
              onChange={(e) => setNewReferenceTitle(e.target.value)}
              placeholder="np. 'Apple - Product Launch Video'"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Description Input */}
          <div className="mb-4">
            <label className="block text-sm text-gray-700 mb-2">Opis (opcjonalnie)</label>
            <textarea
              value={newReferenceDescription}
              onChange={(e) => setNewReferenceDescription(e.target.value)}
              placeholder="Co podoba Ci się w tym materiale? Jakie elementy chcesz wykorzystać?"
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              onClick={handleAddReference}
              className="flex-1"
            >
              Dodaj referencję
            </Button>
            <Button
              onClick={() => {
                setShowAddForm(false);
                setNewReferenceUrl('');
                setNewReferenceTitle('');
                setNewReferenceDescription('');
              }}
              variant="outline"
            >
              Anuluj
            </Button>
          </div>
        </Card>
      )}

      {/* Info Box */}
      <Card className="p-5 bg-purple-50 border-2 border-purple-200">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
              <ImageIcon className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <div className="flex-1">
            <h5 className="text-purple-900 mb-1">Dlaczego referencje są ważne?</h5>
            <p className="text-sm text-purple-800">
              Referencje wizualne pomagają producentowi i ekipie dokładnie zrozumieć Twoje oczekiwania. 
              Im więcej materiałów dodasz, tym lepiej trafimy w Twoją wizję. <strong>Ten krok jest opcjonalny</strong> – 
              możesz go pominąć i przejść dalej.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}