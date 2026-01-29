import { Order } from '../../App';
import { AlertCircle, Briefcase, Calendar, CheckCircle, Star, TrendingUp } from 'lucide-react';
import { Card } from '../ui/card';

type UnifiedProjectsViewProps = {
  pendingPMProjects: Order[];
  managedProjects: Order[];
  language: 'pl' | 'en';
  onReviewPMOffer: (project: Order) => void;
  onManageProject: (project: Order) => void;
};

export function UnifiedProjectsView({
  pendingPMProjects,
  managedProjects,
  language,
  onReviewPMOffer,
  onManageProject
}: UnifiedProjectsViewProps) {
  // No projects at all - show empty state
  if (!pendingPMProjects?.length && !managedProjects?.length) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl text-gray-900 mb-2">
            {language === 'pl' ? 'Zlecenia' : 'Jobs'}
          </h1>
          <p className="text-gray-600">
            {language === 'pl' 
              ? 'Zarządzaj ofertami projektów i aktywnymi zleceniami'
              : 'Manage project offers and active jobs'}
          </p>
        </div>

        {/* Empty State Card */}
        <Card className="p-16 text-center">
          <div className="max-w-md mx-auto">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full mb-6">
              <Briefcase className="w-10 h-10 text-blue-600" />
            </div>
            <h2 className="text-2xl text-gray-900 mb-3">
              {language === 'pl' ? 'Brak zleceń' : 'No Jobs Yet'}
            </h2>
            <p className="text-gray-600 mb-6 leading-relaxed">
              {language === 'pl' 
                ? 'Aktualnie nie masz żadnych ofert projektów ani aktywnych zleceń. Gdy dostaniesz ofertę projektu lub zostaniesz przypisany jako Production Manager, zobaczysz je tutaj.'
                : 'You currently have no project offers or active jobs. When you receive a project offer or are assigned as Production Manager, you\'ll see them here.'}
            </p>
            
            {/* Info boxes */}
            <div className="grid gap-3 mt-8 text-left">
              <div className="flex items-start gap-3 p-4 bg-purple-50 border border-purple-200 rounded-lg">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Star className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-900 mb-1">
                    {language === 'pl' ? '⭐ Zwiększ widoczność profilu' : '⭐ Increase profile visibility'}
                  </p>
                  <p className="text-xs text-gray-600">
                    {language === 'pl' 
                      ? 'Uzupełnij profil w 100% i dodaj portfolio, aby otrzymywać więcej ofert.'
                      : 'Complete your profile 100% and add portfolio to receive more offers.'}
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-900 mb-1">
                    {language === 'pl' ? '📅 Ustaw dostępność' : '📅 Set availability'}
                  </p>
                  <p className="text-xs text-gray-600">
                    {language === 'pl' 
                      ? 'System automatycznie dopasowuje oferty do Twojej dostępności.'
                      : 'The system automatically matches offers to your availability.'}
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-900 mb-1">
                    {language === 'pl' ? '📈 Buduj reputację' : '📈 Build reputation'}
                  </p>
                  <p className="text-xs text-gray-600">
                    {language === 'pl' 
                      ? 'Wykonuj zadania terminowo i dbaj o jakość, aby zdobywać lepsze projekty.'
                      : 'Complete tasks on time and ensure quality to get better projects.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 🚨 PENDING PM OFFERS - Requires Action! */}
      {pendingPMProjects?.length > 0 && (
        <div>
          <div className="mb-3 flex items-center gap-2">
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center animate-pulse">
              <AlertCircle className="w-5 h-5 text-red-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">
              {language === 'pl' ? '🚨 Wymagana akcja: Nowe oferty PM' : '🚨 Action Required: New PM Offers'}
            </h3>
            <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-bold">
              {pendingPMProjects.length}
            </span>
          </div>

          <div className="space-y-3">
            {pendingPMProjects.map((project) => (
              <div
                key={project.id}
                className="bg-white rounded-xl p-4 border-2 border-red-200 hover:border-red-400 transition-all shadow-sm hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-3 py-1 bg-red-600 text-white rounded-full text-xs font-bold uppercase">
                        {language === 'pl' ? 'Wymaga decyzji' : 'Requires Decision'}
                      </span>
                      {project.isRushProject && (
                        <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded text-xs font-medium">
                          RUSH
                        </span>
                      )}
                    </div>

                    <h4 className="text-lg font-bold text-gray-900 mb-1">
                      {project.packageName}
                    </h4>

                    <div className="grid grid-cols-3 gap-3 text-sm">
                      <div>
                        <p className="text-gray-600 text-xs">
                          {language === 'pl' ? 'Klient' : 'Client'}
                        </p>
                        <p className="text-gray-900 font-medium">{project.clientName}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 text-xs">
                          {language === 'pl' ? 'Start' : 'Start'}
                        </p>
                        <p className="text-gray-900 font-medium">
                          {project.startDate
                            ? new Date(project.startDate).toLocaleDateString('pl-PL')
                            : 'TBD'}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600 text-xs">
                          {language === 'pl' ? 'Wartość' : 'Value'}
                        </p>
                        <p className="text-gray-900 font-medium">
                          {new Intl.NumberFormat('pl-PL', {
                            style: 'currency',
                            currency: project.currency || 'PLN'
                          }).format(project.totalPrice || 0)}
                        </p>
                      </div>
                    </div>

                    {project.brief?.projectGoal && (
                      <div className="mt-2 p-2 bg-gray-50 rounded text-xs text-gray-700 line-clamp-2">
                        <strong>{language === 'pl' ? 'Cel:' : 'Goal:'}</strong> {project.brief.projectGoal}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => onReviewPMOffer(project)}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all text-sm font-medium whitespace-nowrap shadow-md hover:shadow-lg"
                  >
                    {language === 'pl' ? 'Przejrzyj i zdecyduj' : 'Review & Decide'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-xs text-red-700">
              {language === 'pl'
                ? '⏱️ Masz 2h na podjęcie decyzji. Po tym czasie oferta zostanie przekierowana do innego PM.'
                : '⏱️ You have 2h to make a decision. After that, the offer will be redirected to another PM.'}
            </p>
          </div>
        </div>
      )}

      {/* 🎬 PROJECTS I MANAGE - Active */}
      {managedProjects?.length > 0 && (
        <div>
          <div className="mb-3 flex items-center gap-2">
            <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-amber-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">
              {language === 'pl' ? '🎬 Projekty którymi zarządzasz' : '🎬 Projects You Manage'}
            </h3>
            <span className="px-2 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-bold">
              {managedProjects.length}
            </span>
          </div>

          <div className="space-y-3">
            {managedProjects.map((project) => (
              <div
                key={project.id}
                className="bg-white rounded-xl p-4 border-2 border-amber-200 hover:border-amber-400 transition-all shadow-sm hover:shadow-md cursor-pointer"
                onClick={() => onManageProject(project)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-3 py-1 bg-amber-600 text-white rounded-full text-xs font-bold">
                        {language === 'pl' ? 'KIEROWNIK PRODUKCJI' : 'PRODUCTION MANAGER'}
                      </span>
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          project.status === 'in-progress'
                            ? 'bg-blue-100 text-blue-800'
                            : project.status === 'confirmed'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {project.status.toUpperCase()}
                      </span>
                    </div>

                    <h4 className="text-lg font-bold text-gray-900 mb-1">
                      {project.packageName}
                    </h4>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      <div>
                        <p className="text-gray-600 text-xs">
                          {language === 'pl' ? 'Klient' : 'Client'}
                        </p>
                        <p className="text-gray-900 font-medium">{project.clientName}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 text-xs">
                          {language === 'pl' ? 'Projekt' : 'Project'}
                        </p>
                        <p className="text-gray-900 font-medium font-mono">#{project.id}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 text-xs">
                          {language === 'pl' ? 'Data' : 'Date'}
                        </p>
                        <p className="text-gray-900 font-medium">{project.date || 'TBD'}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 text-xs">Performance</p>
                        <div className="flex items-center gap-1">
                          {project.productionManagerScore !== undefined ? (
                            <>
                              <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-green-500 to-emerald-600"
                                  style={{ width: `${project.productionManagerScore}%` }}
                                />
                              </div>
                              <span className="text-xs font-bold text-gray-900">
                                {project.productionManagerScore}/100
                              </span>
                            </>
                          ) : (
                            <span className="text-xs text-gray-500">N/A</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onManageProject(project);
                    }}
                    className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-all text-sm font-medium whitespace-nowrap"
                  >
                    {language === 'pl' ? 'Zarządzaj' : 'Manage'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-xs text-amber-700">
              {language === 'pl'
                ? '💡 Jako PM odpowiadasz za terminowość, jakość i komunikację z klientem. Zarządzaj zespołem i harmonogramem.'
                : '💡 As PM you are responsible for timeliness, quality, and client communication. Manage the team and schedule.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}