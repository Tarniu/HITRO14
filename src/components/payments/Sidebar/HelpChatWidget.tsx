import { MessageCircle, ExternalLink, Mail, Phone } from 'lucide-react';

type HelpChatWidgetProps = {
  onOpenChat: () => void;
};

export function HelpChatWidget({ onOpenChat }: HelpChatWidgetProps) {
  return (
    <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
            <MessageCircle className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Potrzebujesz pomocy?</h3>
            <p className="text-xs text-gray-600 mt-0.5">Jesteśmy tu dla Ciebie</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-4">
        <p className="text-sm text-gray-700">
          Masz pytania o płatności, faktury lub rozliczenia? Nasz zespół pomoże Ci w każdej kwestii.
        </p>

        {/* Quick actions */}
        <div className="space-y-2">
          <button
            onClick={onOpenChat}
            className="w-full px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-medium hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            Otwórz chat z PM
          </button>

          <a
            href="mailto:billing@hitro.pl"
            className="w-full px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
          >
            <Mail className="w-4 h-4" />
            billing@hitro.pl
          </a>
        </div>

        {/* Help links */}
        <div className="bg-gray-50 rounded-lg p-4 space-y-2">
          <p className="text-xs text-gray-600 font-semibold mb-2">Przydatne materiały:</p>
          <a
            href="#"
            className="flex items-center gap-2 text-sm text-purple-600 hover:text-purple-700"
          >
            <ExternalLink className="w-3 h-3" />
            Jak działają Change Orders?
          </a>
          <a
            href="#"
            className="flex items-center gap-2 text-sm text-purple-600 hover:text-purple-700"
          >
            <ExternalLink className="w-3 h-3" />
            Polityka zwrotów
          </a>
          <a
            href="#"
            className="flex items-center gap-2 text-sm text-purple-600 hover:text-purple-700"
          >
            <ExternalLink className="w-3 h-3" />
            FAQ o licencjach
          </a>
        </div>

        {/* Emergency contact */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <p className="text-xs text-blue-900 mb-1">
            <strong>Pilna sprawa?</strong>
          </p>
          <a
            href="tel:+48123456789"
            className="flex items-center gap-2 text-sm text-blue-700 hover:text-blue-800 font-medium"
          >
            <Phone className="w-4 h-4" />
            +48 123 456 789
          </a>
          <p className="text-xs text-blue-700 mt-1">Pn-Pt, 9:00-18:00</p>
        </div>
      </div>
    </div>
  );
}
