import { useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

type VisualStyle = {
  id: string;
  name: string;
  category: 'visual' | 'pace' | 'format';
  description: string;
  thumbnail: string;
};

const visualStylesData: VisualStyle[] = [
  { id: 'cinematic', name: 'Cinematic', category: 'visual', description: 'Film-like, dramatic lighting', thumbnail: 'https://images.unsplash.com/photo-1757498580427-e4488e245f50?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaW5lbWF0aWMlMjBmaWxtJTIwbGlnaHRpbmd8ZW58MXx8fHwxNzY1NTYxNjM3fDA&ixlib=rb-4.1.0&q=80&w=1080' },
  { id: 'documentary', name: 'Documentary', category: 'visual', description: 'Natural, authentic feel', thumbnail: 'https://images.unsplash.com/photo-1579696197039-7550f8ce97bc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkb2N1bWVudGFyeSUyMGF1dGhlbnRpYyUyMGZpbG1pbmd8ZW58MXx8fHwxNzY1NTYxNjM4fDA&ixlib=rb-4.1.0&q=80&w=1080' },
  { id: 'social-first', name: 'Social First', category: 'visual', description: 'Optimized for social media', thumbnail: 'https://images.unsplash.com/photo-1694813646506-135688fc24e4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzb2NpYWwlMjBtZWRpYSUyMGNvbnRlbnQlMjBicmlnaHR8ZW58MXx8fHwxNzY1NTYxNjM4fDA&ixlib=rb-4.1.0&q=80&w=1080' },
  { id: 'luxury', name: 'Luxury', category: 'visual', description: 'Premium, high-end look', thumbnail: 'https://images.unsplash.com/photo-1758297679778-d308606a3f51?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBwcmVtaXVtJTIwZ29sZHxlbnwxfHx8fDE3NjU0NzMyODl8MA&ixlib=rb-4.1.0&q=80&w=1080' },
  { id: 'colorful', name: 'Colorful', category: 'visual', description: 'Vibrant, bold colors', thumbnail: 'https://images.unsplash.com/photo-1758524572264-183f3580fc42?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2xvcmZ1bCUyMHZpYnJhbnQlMjB2aWRlb3xlbnwxfHx8fDE3NjU1NjE2Mzh8MA&ixlib=rb-4.1.0&q=80&w=1080' },
  { id: 'moody', name: 'Moody', category: 'visual', description: 'Dark, atmospheric', thumbnail: 'https://images.unsplash.com/photo-1631447149471-5d764423848c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb29keSUyMGRhcmslMjBhdG1vc3BoZXJpY3xlbnwxfHx8fDE3NjU1NjE2Mzl8MA&ixlib=rb-4.1.0&q=80&w=1080' },
  { id: 'high-key', name: 'High Key', category: 'visual', description: 'Bright, clean, airy', thumbnail: 'https://images.unsplash.com/photo-1656960510709-ca02001aeeeb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxicmlnaHQlMjBjbGVhbiUyMHdoaXRlJTIwc3R1ZGlvfGVufDF8fHx8MTc2NTU2MTYzOXww&ixlib=rb-4.1.0&q=80&w=1080' },
  { id: 'low-key', name: 'Low Key', category: 'visual', description: 'Dramatic shadows', thumbnail: 'https://images.unsplash.com/photo-1583239139429-0bfc674f8366?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkcmFtYXRpYyUyMHNoYWRvd3MlMjBsb3clMjBrZXl8ZW58MXx8fHwxNzY1NTYxNjM5fDA&ixlib=rb-4.1.0&q=80&w=1080' },
];

const paceStylesData: VisualStyle[] = [
  { id: 'dynamic', name: 'Dynamic', category: 'pace', description: 'Fast cuts, energetic', thumbnail: 'https://images.unsplash.com/photo-1764628994353-1fa3c731f504?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkeW5hbWljJTIwZmFzdCUyMG1vdmVtZW50fGVufDF8fHx8MTc2NTU2MTY0NXww&ixlib=rb-4.1.0&q=80&w=1080' },
  { id: 'slow', name: 'Slow', category: 'pace', description: 'Deliberate, cinematic', thumbnail: 'https://images.unsplash.com/photo-1751713867033-c48659e51707?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzbG93JTIwY2luZW1hdGljJTIwbW90aW9ufGVufDF8fHx8MTc2NTU2MTY0Nnww&ixlib=rb-4.1.0&q=80&w=1080' },
  { id: 'emotional', name: 'Emotional', category: 'pace', description: 'Story-driven pacing', thumbnail: 'https://images.unsplash.com/photo-1765343409111-d9e7261de99d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbW90aW9uYWwlMjBzdG9yeSUyMGZpbG18ZW58MXx8fHwxNzY1NTYxNjQ2fDA&ixlib=rb-4.1.0&q=80&w=1080' },
  { id: 'minimal', name: 'Minimal', category: 'pace', description: 'Clean, focused cuts', thumbnail: 'https://images.unsplash.com/photo-1548761013-cb519f56c58e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaW5pbWFsJTIwY2xlYW4lMjBzaW1wbGV8ZW58MXx8fHwxNzY1NTYxNjQ2fDA&ixlib=rb-4.1.0&q=80&w=1080' },
];

const formatStylesData: VisualStyle[] = [
  { id: '16:9', name: '16:9 Landscape', category: 'format', description: 'Standard widescreen', thumbnail: 'https://images.unsplash.com/photo-1633629918674-f30880a9bb49?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsYW5kc2NhcGUlMjB3aWRlc2NyZWVuJTIwdmlkZW98ZW58MXx8fHwxNzY1NTYxNjQ2fDA&ixlib=rb-4.1.0&q=80&w=1080' },
  { id: '9:16', name: '9:16 Vertical', category: 'format', description: 'Stories, Reels, TikTok', thumbnail: 'https://images.unsplash.com/photo-1746276584005-77376a4af877?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx2ZXJ0aWNhbCUyMHBob25lJTIwdmlkZW98ZW58MXx8fHwxNzY1NTYxNjQ2fDA&ixlib=rb-4.1.0&q=80&w=1080' },
  { id: '1:1', name: '1:1 Square', category: 'format', description: 'Instagram posts', thumbnail: 'https://images.unsplash.com/photo-1644376763566-c871f4734f90?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzcXVhcmUlMjBpbnN0YWdyYW0lMjBwb3N0fGVufDF8fHx8MTc2NTUyNDkzNnww&ixlib=rb-4.1.0&q=80&w=1080' },
  { id: 'carousel', name: 'Carousel', category: 'format', description: 'Multiple formats', thumbnail: 'https://images.unsplash.com/photo-1697468308228-72096f4f10d3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYXJvdXNlbCUyMG11bHRpcGxlJTIwZnJhbWVzfGVufDF8fHx8MTc2NTU2MTY0N3ww&ixlib=rb-4.1.0&q=80&w=1080' },
];

type VisualStyleSelectionProps = {
  package: any;
  visualStyles: string[];
  paceStyles: string[];
  formatStyles: string[];
  onToggleVisualStyle: (style: string) => void;
  onTogglePaceStyle: (style: string) => void;
  onToggleFormatStyle: (style: string) => void;
};

export function VisualStyleSelection({
  package: pkg,
  visualStyles,
  paceStyles,
  formatStyles,
  onToggleVisualStyle,
  onTogglePaceStyle,
  onToggleFormatStyle,
}: VisualStyleSelectionProps) {
  const toggleStyle = (styleId: string, category: 'visual' | 'pace' | 'format') => {
    if (category === 'visual') {
      onToggleVisualStyle(styleId);
    } else if (category === 'pace') {
      onTogglePaceStyle(styleId);
    } else {
      onToggleFormatStyle(styleId);
    }
  };

  const isSelected = (styleId: string, category: 'visual' | 'pace' | 'format') => {
    if (category === 'visual') return visualStyles.includes(styleId);
    if (category === 'pace') return paceStyles.includes(styleId);
    return formatStyles.includes(styleId);
  };

  return (
    <div className="space-y-8">
      {/* Visual Styles */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-purple-600" />
          <h3 className="text-xl font-bold">Visual Style</h3>
          <Badge variant="outline">Multiple select</Badge>
        </div>
        <p className="text-sm text-gray-600 mb-4">Choose the look and feel that best represents your vision</p>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {visualStylesData.map((style) => (
            <button
              key={style.id}
              onClick={() => toggleStyle(style.id, 'visual')}
              className={`relative group ${
                isSelected(style.id, 'visual')
                  ? 'ring-4 ring-purple-500 ring-offset-2'
                  : 'hover:ring-2 hover:ring-gray-300 hover:ring-offset-2'
              } rounded-xl transition-all`}
            >
              <div className="aspect-[4/3] rounded-xl flex items-center justify-center relative overflow-hidden">
                {/* Background Image */}
                <img 
                  src={style.thumbnail} 
                  alt={style.name}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                
                {isSelected(style.id, 'visual') && (
                  <div className="absolute inset-0 bg-purple-600/20 flex items-center justify-center">
                    <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center">
                      <Check className="w-6 h-6 text-white" />
                    </div>
                  </div>
                )}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                  <p className="text-white font-semibold text-sm">{style.name}</p>
                  <p className="text-white/80 text-xs">{style.description}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Pace / Editing Style */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-orange-600" />
          <h3 className="text-xl font-bold">Pace & Editing</h3>
          <Badge variant="outline">Multiple select</Badge>
        </div>
        <p className="text-sm text-gray-600 mb-4">How should your story unfold?</p>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {paceStylesData.map((style) => (
            <button
              key={style.id}
              onClick={() => toggleStyle(style.id, 'pace')}
              className={`relative group ${
                isSelected(style.id, 'pace')
                  ? 'ring-4 ring-orange-500 ring-offset-2'
                  : 'hover:ring-2 hover:ring-gray-300 hover:ring-offset-2'
              } rounded-xl transition-all`}
            >
              <div className="aspect-[4/3] rounded-xl flex items-center justify-center relative overflow-hidden">
                {/* Background Image */}
                <img 
                  src={style.thumbnail} 
                  alt={style.name}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                
                {isSelected(style.id, 'pace') && (
                  <div className="absolute inset-0 bg-orange-600/20 flex items-center justify-center">
                    <div className="w-12 h-12 bg-orange-600 rounded-full flex items-center justify-center">
                      <Check className="w-6 h-6 text-white" />
                    </div>
                  </div>
                )}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                  <p className="text-white font-semibold text-sm">{style.name}</p>
                  <p className="text-white/80 text-xs">{style.description}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Format */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-blue-600" />
          <h3 className="text-xl font-bold">Format & Aspect Ratio</h3>
          <Badge variant="outline">Multiple select</Badge>
        </div>
        <p className="text-sm text-gray-600 mb-4">What platforms will you use this for?</p>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {formatStylesData.map((style) => (
            <button
              key={style.id}
              onClick={() => toggleStyle(style.id, 'format')}
              className={`relative group ${
                isSelected(style.id, 'format')
                  ? 'ring-4 ring-blue-500 ring-offset-2'
                  : 'hover:ring-2 hover:ring-gray-300 hover:ring-offset-2'
              } rounded-xl transition-all`}
            >
              <div className="aspect-[4/3] rounded-xl flex items-center justify-center relative overflow-hidden">
                {/* Background Image */}
                <img 
                  src={style.thumbnail} 
                  alt={style.name}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                
                {isSelected(style.id, 'format') && (
                  <div className="absolute inset-0 bg-blue-600/20 flex items-center justify-center">
                    <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                      <Check className="w-6 h-6 text-white" />
                    </div>
                  </div>
                )}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                  <p className="text-white font-semibold text-sm">{style.name}</p>
                  <p className="text-white/80 text-xs">{style.description}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Selection Summary */}
      {(visualStyles.length > 0 || paceStyles.length > 0 || formatStyles.length > 0) && (
        <Card className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-200">
          <h4 className="font-semibold mb-3">Your Visual Direction</h4>
          <div className="flex flex-wrap gap-2">
            {visualStyles.map(styleId => {
              const style = visualStylesData.find(s => s.id === styleId);
              return style ? (
                <Badge key={styleId} className="bg-purple-600 text-white">
                  {style.name}
                </Badge>
              ) : null;
            })}
            {paceStyles.map(styleId => {
              const style = paceStylesData.find(s => s.id === styleId);
              return style ? (
                <Badge key={styleId} className="bg-orange-600 text-white">
                  {style.name}
                </Badge>
              ) : null;
            })}
            {formatStyles.map(styleId => {
              const style = formatStylesData.find(s => s.id === styleId);
              return style ? (
                <Badge key={styleId} className="bg-blue-600 text-white">
                  {style.name}
                </Badge>
              ) : null;
            })}
          </div>
        </Card>
      )}
    </div>
  );
}