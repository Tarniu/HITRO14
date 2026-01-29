/**
 * Translation dictionary for Hitro application
 * Supports PL (Polish) and EN (English)
 */

export type LanguageCode = 'pl' | 'en';

export type TranslationDict = {
  [key: string]: {
    pl: string;
    en: string;
  };
};

export const translations: TranslationDict = {
  // Navigation
  'nav.orders': { pl: 'Zamówienia', en: 'Orders' },
  'nav.tasks': { pl: 'Zadania', en: 'Tasks' },
  'nav.financials': { pl: 'Finanse', en: 'Financials' },
  'nav.talents': { pl: 'Talenty', en: 'Talents' },
  'nav.settings': { pl: 'Ustawienia', en: 'Settings' },
  'nav.dashboard': { pl: 'Panel', en: 'Dashboard' },
  'nav.chat': { pl: 'Czat', en: 'Chat' },
  'nav.activity': { pl: 'Aktywność', en: 'Activity' },
  'nav.locations': { pl: 'Lokalizacje', en: 'Locations' },
  'nav.screenplay': { pl: 'Scenariusz', en: 'Screenplay' },
  'nav.shotlist': { pl: 'Shot List', en: 'Shot List' },
  'nav.packages': { pl: 'Pakiety', en: 'Packages' },
  'nav.brief': { pl: 'Brief', en: 'Brief' },

  // Roles
  'label.client': { pl: 'Klient', en: 'Client' },
  'label.admin': { pl: 'Admin', en: 'Admin' },
  'label.talent': { pl: 'Talent', en: 'Talent' },
  'label.producer': { pl: 'Producent', en: 'Producer' },

  // General labels
  'label.language': { pl: 'Język', en: 'Language' },
  'label.currency': { pl: 'Waluta', en: 'Currency' },
  'label.package': { pl: 'Pakiet', en: 'Package' },
  'label.location': { pl: 'Lokalizacja', en: 'Location' },
  'label.status': { pl: 'Status', en: 'Status' },
  'label.priority': { pl: 'Priorytet', en: 'Priority' },
  'label.duration': { pl: 'Czas trwania', en: 'Duration' },
  'label.deadline': { pl: 'Termin', en: 'Deadline' },
  'label.budget': { pl: 'Budżet', en: 'Budget' },
  'label.price': { pl: 'Cena', en: 'Price' },
  'label.cost': { pl: 'Koszt', en: 'Cost' },
  'label.margin': { pl: 'Marża', en: 'Margin' },
  'label.date': { pl: 'Data', en: 'Date' },
  'label.time': { pl: 'Godzina', en: 'Time' },
  'label.notes': { pl: 'Notatki', en: 'Notes' },
  'label.description': { pl: 'Opis', en: 'Description' },
  'label.name': { pl: 'Nazwa', en: 'Name' },
  'label.email': { pl: 'Email', en: 'Email' },
  'label.phone': { pl: 'Telefon', en: 'Phone' },
  'label.company': { pl: 'Firma', en: 'Company' },
  'label.role': { pl: 'Rola', en: 'Role' },
  'label.rate': { pl: 'Stawka', en: 'Rate' },
  'label.availability': { pl: 'Dostępność', en: 'Availability' },

  // Buttons
  'btn.save': { pl: 'Zapisz', en: 'Save' },
  'btn.cancel': { pl: 'Anuluj', en: 'Cancel' },
  'btn.delete': { pl: 'Usuń', en: 'Delete' },
  'btn.edit': { pl: 'Edytuj', en: 'Edit' },
  'btn.add': { pl: 'Dodaj', en: 'Add' },
  'btn.create': { pl: 'Utwórz', en: 'Create' },
  'btn.update': { pl: 'Aktualizuj', en: 'Update' },
  'btn.submit': { pl: 'Wyślij', en: 'Submit' },
  'btn.close': { pl: 'Zamknij', en: 'Close' },
  'btn.back': { pl: 'Wstecz', en: 'Back' },
  'btn.next': { pl: 'Dalej', en: 'Next' },
  'btn.finish': { pl: 'Zakończ', en: 'Finish' },
  'btn.assignTalent': { pl: 'Przypisz talent', en: 'Assign talent' },
  'btn.reassignTalent': { pl: 'Zmień talent', en: 'Reassign talent' },
  'btn.editTask': { pl: 'Edytuj zadanie', en: 'Edit task' },
  'btn.startTask': { pl: 'Rozpocznij zadanie', en: 'Start task' },
  'btn.completeTask': { pl: 'Zakończ zadanie', en: 'Complete task' },
  'btn.requestStaffing': { pl: 'Poproś o ekipę', en: 'Request staffing' },
  'btn.viewDetails': { pl: 'Zobacz szczegóły', en: 'View details' },
  'btn.openTask': { pl: 'Otwórz zadanie', en: 'Open task' },
  'btn.markComplete': { pl: 'Oznacz jako ukończone', en: 'Mark complete' },
  'btn.sendMessage': { pl: 'Wyślij wiadomość', en: 'Send message' },

  // Task related
  'task.defaultTasks': { pl: 'Domyślne zadania', en: 'Default tasks' },
  'task.productionTasks': { pl: 'Zadania produkcyjne', en: 'Production tasks' },
  'task.totalTasks': { pl: 'Wszystkich zadań', en: 'Total tasks' },
  'task.planned': { pl: 'Zaplanowane', en: 'Planned' },
  'task.inProgress': { pl: 'W trakcie', en: 'In progress' },
  'task.done': { pl: 'Ukończone', en: 'Done' },
  'task.delayed': { pl: 'Opóźnione', en: 'Delayed' },
  'task.blocked': { pl: 'Zablokowane', en: 'Blocked' },
  'task.totalHours': { pl: 'Godzin razem', en: 'Total hours' },
  'task.onSite': { pl: 'Na miejscu', en: 'On-site' },
  'task.remote': { pl: 'Zdalnie', en: 'Remote' },
  'task.assignedTeam': { pl: 'Przypisana ekipa', en: 'Assigned team' },
  'task.requiredRoles': { pl: 'Wymagane role', en: 'Required roles' },
  'task.dependencies': { pl: 'Zależności', en: 'Dependencies' },
  'task.dependsOn': { pl: 'Zależy od', en: 'Depends on' },

  // Task types
  'taskType.preproduction': { pl: 'Preprodukcja', en: 'Pre-production' },
  'taskType.shoot': { pl: 'Zdjęcia', en: 'Shooting' },
  'taskType.photo': { pl: 'Fotografia', en: 'Photography' },
  'taskType.edit': { pl: 'Montaż', en: 'Editing' },
  'taskType.color': { pl: 'Korekcja kolorów', en: 'Color grading' },
  'taskType.export': { pl: 'Eksport i dostawa', en: 'Export & delivery' },
  'taskType.motion': { pl: 'Motion graphics', en: 'Motion graphics' },
  'taskType.sound': { pl: 'Dźwięk', en: 'Sound design' },
  'taskType.review': { pl: 'Odbiór', en: 'Review' },

  // Financial
  'financial.overview': { pl: 'Przegląd finansowy', en: 'Financial overview' },
  'financial.clientPrice': { pl: 'Cena dla klienta', en: 'Client price' },
  'financial.internalCost': { pl: 'Koszt wewnętrzny', en: 'Internal cost' },
  'financial.grossMargin': { pl: 'Marża brutto', en: 'Gross margin' },
  'financial.costBreakdown': { pl: 'Rozłożenie kosztów', en: 'Cost breakdown' },
  'financial.talentCosts': { pl: 'Koszty talentów', en: 'Talent costs' },
  'financial.gearCosts': { pl: 'Koszty sprzętu', en: 'Gear & equipment' },
  'financial.locationCosts': { pl: 'Koszty lokalizacji', en: 'Location fees' },
  'financial.otherCosts': { pl: 'Inne koszty', en: 'Other costs' },
  'financial.totalCost': { pl: 'Całkowity koszt', en: 'Total cost' },
  'financial.revenue': { pl: 'Przychód', en: 'Revenue' },
  'financial.profit': { pl: 'Zysk', en: 'Profit' },
  'financial.adminOnly': { pl: 'Tylko dla Admina - Dane poufne', en: 'Admin Only - Confidential Data' },
  'financial.notVisibleToClients': { 
    pl: 'Te informacje NIE są widoczne dla klientów ani talentów. Tylko do użytku wewnętrznego.', 
    en: 'This information is NOT visible to clients or talents. Internal use only.' 
  },
  'financial.revenueFrom': { pl: 'Przychód z pakietu', en: 'Revenue from package' },
  'financial.totalExpenses': { pl: 'Całkowite wydatki produkcyjne', en: 'Total production expenses' },
  'financial.matchesFinancialsTab': { 
    pl: '🔗 Te liczby zgadzają się z zakładką Finanse - to samo źródło obliczeń', 
    en: '🔗 These numbers match the Financials tab - same calculation source' 
  },
  'financial.costByTask': { pl: 'Rozłożenie kosztów po zadaniach', en: 'Cost breakdown by task' },

  // Order statuses
  'status.new': { pl: 'Nowe', en: 'New' },
  'status.pending': { pl: 'Oczekuje', en: 'Pending' },
  'status.confirmed': { pl: 'Potwierdzone', en: 'Confirmed' },
  'status.inProgress': { pl: 'W trakcie', en: 'In progress' },
  'status.completed': { pl: 'Ukończone', en: 'Completed' },
  'status.cancelled': { pl: 'Anulowane', en: 'Cancelled' },

  // Priority levels
  'priority.low': { pl: 'Niski', en: 'Low' },
  'priority.medium': { pl: 'Średni', en: 'Medium' },
  'priority.high': { pl: 'Wysoki', en: 'High' },
  'priority.critical': { pl: 'Krytyczny', en: 'Critical' },

  // Messages
  'msg.noOrders': { pl: 'Brak zamówień', en: 'No orders' },
  'msg.noTasks': { pl: 'Brak zadań', en: 'No tasks' },
  'msg.noTalents': { pl: 'Brak talentów', en: 'No talents' },
  'msg.loading': { pl: 'Ładowanie...', en: 'Loading...' },
  'msg.error': { pl: 'Błąd', en: 'Error' },
  'msg.success': { pl: 'Sukces', en: 'Success' },
  'msg.confirmDelete': { pl: 'Czy na pewno chcesz usunąć ten brand?', en: 'Are you sure you want to delete this brand?' },
  'msg.noTalentFound': {
    pl: 'Na razie nie udało się dobrać ekipy. Producent ręcznie dobierze talentów.',
    en: "We couldn't automatically assign a crew yet. A producer will staff this project manually."
  },
  'msg.taskStarted': { pl: 'Zadanie rozpoczęte!', en: 'Task started!' },
  'msg.taskCompleted': { pl: 'Zadanie ukończone!', en: 'Task completed!' },
  'msg.taskUpdated': { pl: 'Zadanie zaktualizowane!', en: 'Task updated!' },
  'msg.talentReassigned': { pl: 'Talent zmieniony!', en: 'Talent reassigned!' },
  'msg.allTasksComplete': { pl: '🎉 Wszystkie zadania ukończone!', en: '🎉 All tasks complete!' },
  'msg.cannotStartTask': { 
    pl: 'Nie można rozpocząć zadania - najpierw ukończ zadania, od których ono zależy', 
    en: 'Cannot start task - complete dependency tasks first' 
  },

  // Order wizard
  'wizard.orderType': { pl: 'Typ zamówienia', en: 'Order type' },
  'wizard.package': { pl: 'Pakiet', en: 'Package' },
  'wizard.location': { pl: 'Lokalizacja', en: 'Location' },
  'wizard.schedule': { pl: 'Harmonogram', en: 'Schedule' },
  'wizard.summary': { pl: 'Podsumowanie', en: 'Summary' },
  'wizard.productionPlan': { pl: 'Plan produkcji', en: 'Production plan' },
  'wizard.estimatedSchedule': { pl: 'Szacowany harmonogram', en: 'Estimated schedule' },
  'wizard.selectPackage': { pl: 'Wybierz pakiet', en: 'Select package' },
  'wizard.selectLocation': { pl: 'Wybierz lokalizację', en: 'Select location' },
  'wizard.reviewAndSubmit': { pl: 'Przejrzyj i wyślij', en: 'Review and submit' },

  // Packages
  'package.mini': { pl: 'Mini', en: 'Mini' },
  'package.standard': { pl: 'Standard', en: 'Standard' },
  'package.advanced': { pl: 'Zaawansowany', en: 'Advanced' },
  'package.suggestedLocations': { pl: 'Sugerowane lokalizacje', en: 'Suggested locations' },

  // Locations
  'location.indoor': { pl: 'Wnętrze', en: 'Indoor' },
  'location.outdoor': { pl: 'Na zewnątrz', en: 'Outdoor' },
  'location.studio': { pl: 'Studio', en: 'Studio' },
  'location.onLocation': { pl: 'Na planie', en: 'On location' },

  // Chat
  'chat.sendMessage': { pl: 'Wyślij wiadomość', en: 'Send message' },
  'chat.typeMessage': { pl: 'Wpisz wiadomość...', en: 'Type a message...' },
  'chat.noMessages': { pl: 'Brak wiadomości', en: 'No messages' },
  'chat.system': { pl: 'System', en: 'System' },

  // Activity
  'activity.recent': { pl: 'Ostatnia aktywność', en: 'Recent activity' },
  'activity.noActivity': { pl: 'Brak aktywności', en: 'No activity' },
  'activity.orderCreated': { pl: 'Zamówienie utworzone', en: 'Order created' },
  'activity.taskStarted': { pl: 'Zadanie rozpoczęte', en: 'Task started' },
  'activity.taskCompleted': { pl: 'Zadanie ukończone', en: 'Task completed' },
  'activity.talentAssigned': { pl: 'Talent przypisany', en: 'Talent assigned' },
  'activity.talentReassigned': { pl: 'Talent zmieniony', en: 'Talent reassigned' },

  // Settings
  'settings.preferences': { pl: 'Preferencje', en: 'Preferences' },
  'settings.profile': { pl: 'Profil', en: 'Profile' },
  'settings.languageAndCurrency': { pl: 'Język i waluta', en: 'Language & Currency' },
  'settings.selectLanguage': { pl: 'Wybierz język', en: 'Select language' },
  'settings.selectCurrency': { pl: 'Wybierz walutę', en: 'Select currency' },
  'settings.polish': { pl: 'Polski', en: 'Polish' },
  'settings.english': { pl: 'Angielski', en: 'English' },

  // Common phrases
  'common.hours': { pl: 'godz.', en: 'hours' },
  'common.days': { pl: 'dni', en: 'days' },
  'common.total': { pl: 'Razem', en: 'Total' },
  'common.from': { pl: 'od', en: 'from' },
  'common.to': { pl: 'do', en: 'to' },
  'common.at': { pl: 'o', en: 'at' },
  'common.on': { pl: 'dnia', en: 'on' },
  'common.yes': { pl: 'Tak', en: 'Yes' },
  'common.no': { pl: 'Nie', en: 'No' },
  'common.all': { pl: 'Wszystkie', en: 'All' },
  'common.none': { pl: 'Brak', en: 'None' },
  'common.optional': { pl: 'Opcjonalny', en: 'Optional' },
  'common.required': { pl: 'Wymagany', en: 'Required' },
  'common.unknown': { pl: 'Nieznany', en: 'Unknown' },
  
  // View modes
  'view.asClient': { pl: 'Widok klienta', en: 'Client view' },
  'view.asAdmin': { pl: 'Widok admina', en: 'Admin view' },
  'view.asTalent': { pl: 'Widok talentu', en: 'Talent view' },

  // Tabs
  'tab.overview': { pl: 'Przegląd', en: 'Overview' },
  'tab.tasks': { pl: 'Zadania', en: 'Tasks' },
  'tab.financials': { pl: 'Finanse', en: 'Financials' },
  'tab.talents': { pl: 'Talenty', en: 'Talents' },
  'tab.chat': { pl: 'Czat', en: 'Chat' },
  'tab.activity': { pl: 'Aktywność', en: 'Activity' },
  'tab.locations': { pl: 'Lokalizacje', en: 'Locations' },
  'tab.screenplay': { pl: 'Scenariusz', en: 'Screenplay' },
  'tab.shotList': { pl: 'Shot List', en: 'Shot List' },
  'tab.brief': { pl: 'Brief', en: 'Brief' },

  // Legal Documents / Contracts & Legal
  'Contracts & Legal': { pl: 'Umowy i dokumenty prawne', en: 'Contracts & Legal' },
  'Legal documents and agreements': { pl: 'Dokumenty prawne i umowy', en: 'Legal documents and agreements' },
  'Dodaj dokument': { pl: 'Dodaj dokument', en: 'Add document' },
  'Łącznie dokumentów': { pl: 'Łącznie dokumentów', en: 'Total documents' },
  'Podpisane': { pl: 'Podpisane', en: 'Signed' },
  'Oczekujące': { pl: 'Oczekujące', en: 'Pending' },
  'Brakuje standardowych dokumentów prawnych': { pl: 'Brakuje standardowych dokumentów prawnych', en: 'Missing standard legal documents' },
  'Dla tego typu projektu zalecamy dodać następujące dokumenty:': { pl: 'Dla tego typu projektu zalecamy dodać następujące dokumenty:', en: 'For this project type, we recommend adding the following documents:' },
  
  // New translations for Contracts & Legal redesign
  'Tutaj znajdziesz wszystkie umowy i dokumenty prawne związane z Twoim projektem. Jeśli coś jest niejasne, skontaktuj się z opiekunem produkcji.': { 
    pl: 'Tutaj znajdziesz wszystkie umowy i dokumenty prawne związane z Twoim projektem. Jeśli coś jest niejasne, skontaktuj się z opiekunem produkcji.', 
    en: 'Here you will find all contracts and legal documents related to your project. If anything is unclear, contact your production manager.' 
  },
  'Zarządzaj dokumentami, widocznością dla klienta i brakującymi elementami.': { 
    pl: 'Zarządzaj dokumentami, widocznością dla klienta i brakującymi elementami.', 
    en: 'Manage documents, client visibility, and missing items.' 
  },
  'Status prawny projektu: Kompletny': { pl: 'Status prawny projektu: Kompletny', en: 'Legal status: Complete' },
  'Wszystkie wymagane dokumenty są podpisane i gotowe.': { pl: 'Wszystkie wymagane dokumenty są podpisane i gotowe.', en: 'All required documents are signed and ready.' },
  'Status prawny projektu: Oczekujące': { pl: 'Status prawny projektu: Oczekujące', en: 'Legal status: Pending' },
  'dokumentów oczekuje na podpis lub akceptację.': { pl: 'dokumentów oczekuje na podpis lub akceptację.', en: 'documents awaiting signature or acceptance.' },
  'Status prawny projektu: Brakuje dokumentów': { pl: 'Status prawny projektu: Brakuje dokumentów', en: 'Legal status: Missing documents' },
  'wymaganych dokumentów nie zostało jeszcze dodanych.': { pl: 'wymaganych dokumentów nie zostało jeszcze dodanych.', en: 'required documents have not been added yet.' },
  'dokument': { pl: 'dokument', en: 'document' },
  'dokumentów': { pl: 'dokumentów', en: 'documents' },
  'Wymaga akcji:': { pl: 'Wymaga akcji:', en: 'Requires action:' },
  'Brak dokumentów prawnych': { pl: 'Brak dokumentów prawnych', en: 'No legal documents' },
  'Dokumenty prawne dla tego projektu są w przygotowaniu. Twój opiekun produkcji da Ci znać, gdy będą gotowe do wglądu.': { 
    pl: 'Dokumenty prawne dla tego projektu są w przygotowaniu. Twój opiekun produkcji da Ci znać, gdy będą gotowe do wglądu.', 
    en: 'Legal documents for this project are being prepared. Your production manager will let you know when they are ready for review.' 
  },
  'Rozpocznij od dodania pierwszego dokumentu prawnego dla tego projektu.': { 
    pl: 'Rozpocznij od dodania pierwszego dokumentu prawnego dla tego projektu.', 
    en: 'Start by adding the first legal document for this project.' 
  },
  'Dodaj pierwszy dokument': { pl: 'Dodaj pierwszy dokument', en: 'Add first document' },
  'Wyświetlone': { pl: 'Wyświetlone', en: 'Viewed' },
  
  // Document types
  'Umowa główna (MSA)': { pl: 'Umowa główna (MSA)', en: 'Master Service Agreement' },
  'Umowa produkcyjna': { pl: 'Umowa produkcyjna', en: 'Production Contract' },
  'Zgoda na wykorzystanie lokacji': { pl: 'Zgoda na wykorzystanie lokacji', en: 'Location Release' },
  'Zgoda na wizerunek': { pl: 'Zgoda na wizerunek', en: 'Talent Release' },
  'Licencja muzyczna': { pl: 'Licencja muzyczna', en: 'Music License' },
  'Licencja na materiały stock': { pl: 'Licencja na materiały stock', en: 'Stock Footage License' },
  'Umowa o poufności (NDA)': { pl: 'Umowa o poufności (NDA)', en: 'Non-Disclosure Agreement' },
  'Umowa RODO': { pl: 'Umowa RODO', en: 'GDPR Data Processing' },
  'Przeniesienie praw autorskich': { pl: 'Przeniesienie praw autorskich', en: 'Copyright Transfer' },
  'Umowa o prawach użytkowania': { pl: 'Umowa o prawach użytkowania', en: 'Usage Rights Agreement' },
  'Inny dokument': { pl: 'Inny dokument', en: 'Other Document' },
  
  'Sugerowane dokumenty dla tego projektu': { pl: 'Sugerowane dokumenty dla tego projektu', en: 'Suggested documents for this project' },
  'Standardowe dokumenty dla tego typu produkcji': { pl: 'Standardowe dokumenty dla tego typu produkcji', en: 'Standard documents for this production type' },
  'Zwiń': { pl: 'Zwiń', en: 'Collapse' },
  'Wymagany': { pl: 'Wymagany', en: 'Required' },
  'Powód:': { pl: 'Powód:', en: 'Reason:' },
  'Dodaj': { pl: 'Dodaj', en: 'Add' },
  'Zalecany': { pl: 'Zalecany', en: 'Recommended' },
  
  'Wszystkie dokumenty': { pl: 'Wszystkie dokumenty', en: 'All documents' },
  'Nie dodano jeszcze żadnych dokumentów.': { pl: 'Nie dodano jeszcze żadnych dokumentów.', en: 'No documents added yet.' },
  
  // Add Legal Document Modal
  'Dodaj dokument prawny': { pl: 'Dodaj dokument prawny', en: 'Add legal document' },
  'Dodaj umowę lub inny dokument prawny do projektu': { pl: 'Dodaj umowę lub inny dokument prawny do projektu', en: 'Add contract or legal document to the project' },
  'Typ dokumentu': { pl: 'Typ dokumentu', en: 'Document type' },
  'Tytuł dokumentu': { pl: 'Tytuł dokumentu', en: 'Document title' },
  'np. Umowa produkcyjna - Projekt XYZ': { pl: 'np. Umowa produkcyjna - Projekt XYZ', en: 'e.g. Production Contract - Project XYZ' },
  'Opis (opcjonalnie)': { pl: 'Opis (opcjonalnie)', en: 'Description (optional)' },
  'Dodatkowy opis dokumentu widoczny dla klienta': { pl: 'Dodatkowy opis dokumentu widoczny dla klienta', en: 'Additional description visible to client' },
  'Plik dokumentu': { pl: 'Plik dokumentu', en: 'Document file' },
  'Kliknij aby wybrać plik': { pl: 'Kliknij aby wybrać plik', en: 'Click to select file' },
  'PDF, DOC, DOCX - maksymalnie 10 MB': { pl: 'PDF, DOC, DOCX - maksymalnie 10 MB', en: 'PDF, DOC, DOCX - max 10 MB' },
  'Status dokumentu': { pl: 'Status dokumentu', en: 'Document status' },
  'Szkic': { pl: 'Szkic', en: 'Draft' },
  'W weryfikacji': { pl: 'W weryfikacji', en: 'In Review' },
  'Gotowy do podpisu': { pl: 'Gotowy do podpisu', en: 'Ready to Sign' },
  'Podpisany': { pl: 'Podpisany', en: 'Signed' },
  'Wymagany dla tego projektu': { pl: 'Wymagany dla tego projektu', en: 'Required for this project' },
  'Czy ten dokument jest wymagany standardowo dla tego typu projektu?': { pl: 'Czy ten dokument jest wymagany standardowo dla tego typu projektu?', en: 'Is this document required by default for this project type?' },
  'Wymaga działania klienta': { pl: 'Wymaga działania klienta', en: 'Client action required' },
  'Czy klient musi podpisać lub zaakceptować ten dokument?': { pl: 'Czy klient musi podpisać lub zaakceptować ten dokument?', en: 'Does the client need to sign or accept this document?' },
  'Widoczny dla klienta': { pl: 'Widoczny dla klienta', en: 'Visible to client' },
  'Czy klient powinien widzieć ten dokument od razu?': { pl: 'Czy klient powinien widzieć ten dokument od razu?', en: 'Should the client see this document immediately?' },
  'Notatki wewnętrzne (nie widoczne dla klienta)': { pl: 'Notatki wewnętrzne (nie widoczne dla klienta)', en: 'Internal notes (not visible to client)' },
  'Wewnętrzne uwagi dla zespołu...': { pl: 'Wewnętrzne uwagi dla zespołu...', en: 'Internal notes for the team...' },
  'Anuluj': { pl: 'Anuluj', en: 'Cancel' },
  'Ten dokument będzie natychmiast widoczny dla klienta po zapisaniu.': { pl: 'Ten dokument będzie natychmiast widoczny dla klienta po zapisaniu.', en: 'This document will be immediately visible to the client after saving.' },
  
  // Document statuses
  'Dodany': { pl: 'Dodany', en: 'Added' },
  'Wygasły': { pl: 'Wygasły', en: 'Expired' },
  
  // Document actions
  'Dodano:': { pl: 'Dodano:', en: 'Added:' },
  'Widoczne dla klienta': { pl: 'Widoczne dla klienta', en: 'Visible to client' },
  'Zobacz': { pl: 'Zobacz', en: 'View' },
  'Pobierz': { pl: 'Pobierz', en: 'Download' },
  'Podpisz / Zaakceptuj': { pl: 'Podpisz / Zaakceptuj', en: 'Sign / Accept' },
  'Tylko wewnętrzne': { pl: 'Tylko wewnętrzne', en: 'Internal only' },
  'Wyświetlone przez klienta': { pl: 'Wyświetlone przez klienta', en: 'Viewed by client' },
  'Podpisane przez klienta': { pl: 'Podpisane przez klienta', en: 'Signed by client' },
  'Ten dokument wymaga Twojej akceptacji lub podpisu.': { pl: 'Ten dokument wymaga Twojej akceptacji lub podpisu.', en: 'This document requires your acceptance or signature.' },
  'Opcjonalny': { pl: 'Opcjonalny', en: 'Optional' },
  'Rozwiń': { pl: 'Rozwiń', en: 'Expand' },
  
  // Client alerts
  'Masz dokumenty oczekujące na akceptację': { pl: 'Masz dokumenty oczekujące na akceptację', en: 'You have documents pending acceptance' },
  'Bez podpisania wymaganych dokumentów nie będziemy mogli kontynuować projektu.': { pl: 'Bez podpisania wymaganych dokumentów nie będziemy mogli kontynuować projektu.', en: 'Without signing the required documents, we cannot continue with the project.' },
  'Dokumenty prawne i umowy': { pl: 'Dokumenty prawne i umowy', en: 'Legal documents and agreements' },
  'Wszystkie dokumenty prawne związane z twoim projektem': { pl: 'Wszystkie dokumenty prawne związane z twoim projektem', en: 'All legal documents related to your project' },
  'Twoje dokumenty': { pl: 'Twoje dokumenty', en: 'Your documents' },
  'Nie masz jeszcze żadnych dokumentów. Czekamy na przygotowanie umów.': { pl: 'Nie masz jeszcze żadnych dokumentów. Czekamy na przygotowanie umów.', en: 'You don\'t have any documents yet. We\'re preparing the contracts.' },
};