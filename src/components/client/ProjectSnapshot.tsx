/**
 * PROJECT SNAPSHOT - 3-5 kart "w skrócie"
 * 
 * Pokazuje:
 * - Termin dostawy
 * - Status płatności
 * - Etap produkcji
 * - Liczba aktywnych zadań
 * - Najbliższy milestone
 */

import { ProjectSnapshotCard } from './ProjectSnapshotCard';
import { Order } from '../../types/core';

type ProjectSnapshotProps = {
  order: Order;
};

export function ProjectSnapshot({ order }: ProjectSnapshotProps) {
  const metrics = generateMetrics(order);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Projekt w skrócie</h3>
        <p className="text-sm text-gray-600 mt-1">
          Najważniejsze informacje o projekcie
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map((metric) => (
          <ProjectSnapshotCard key={metric.id} metric={metric} />
        ))}
      </div>
    </div>
  );
}

function generateMetrics(order: Order) {
  const metrics = [];

  // 1. Termin dostawy
  const deliveryDate = order.expectedEndDate
    ? new Date(order.expectedEndDate).toLocaleDateString('pl-PL', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Nieokreślony';

  const daysRemaining = order.expectedEndDate
    ? Math.ceil((new Date(order.expectedEndDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;

  metrics.push({
    id: 'delivery',
    type: 'delivery' as const,
    title: 'Termin dostawy',
    value: deliveryDate,
    hint: daysRemaining
      ? daysRemaining > 0
        ? `Pozostało ${daysRemaining} dni`
        : `Opóźnienie: ${Math.abs(daysRemaining)} dni`
      : undefined,
    status: daysRemaining
      ? daysRemaining > 7
        ? 'success'
        : daysRemaining > 0
        ? 'warning'
        : 'danger'
      : ('neutral' as const),
  });

  // 2. Status płatności
  const paymentStatusLabel = order.paymentStatus === 'PAID' ? 'Opłacone' : 'Oczekuje na płatność';
  metrics.push({
    id: 'payment',
    type: 'payment' as const,
    title: 'Status płatności',
    value: paymentStatusLabel,
    hint: order.paymentStatus === 'PAID' ? 'Wszystko w porządku' : 'Wymagana płatność',
    status: order.paymentStatus === 'PAID' ? ('success' as const) : ('danger' as const),
  });

  // 3. Etap produkcji
  const stageLabels: Record<string, string> = {
    preprod: 'Pre-produkcja',
    production: 'Produkcja',
    postprod: 'Post-produkcja',
    delivery: 'Dostawa',
    completed: 'Ukończony',
  };
  const stageLabel = stageLabels[order.currentStage] || order.currentStage;
  metrics.push({
    id: 'stage',
    type: 'stage' as const,
    title: 'Etap produkcji',
    value: stageLabel,
    hint: 'Aktualny etap realizacji',
    status: 'neutral' as const,
  });

  // 4. Liczba aktywnych zadań
  const activeTasks = (order.tasks || []).filter((t) => t.status !== 'DONE' && t.status !== 'CANCELLED');
  metrics.push({
    id: 'tasks',
    type: 'tasks' as const,
    title: 'Aktywne zadania',
    value: `${activeTasks.length} w toku`,
    hint: activeTasks.length > 0 ? 'Zespół pracuje' : 'Brak aktywnych zadań',
    status: activeTasks.length > 0 ? ('neutral' as const) : ('success' as const),
  });

  // 5. Najbliższy milestone
  const upcomingMilestone = getNextMilestone(order);
  metrics.push({
    id: 'milestone',
    type: 'milestone' as const,
    title: 'Najbliższy milestone',
    value: upcomingMilestone.label,
    hint: upcomingMilestone.hint,
    status: 'neutral' as const,
  });

  return metrics;
}

function getNextMilestone(order: Order): { label: string; hint?: string } {
  // Check brief approval
  if (!order.brief || order.brief.briefStatus !== 'APPROVED') {
    return {
      label: 'Akceptacja briefu',
      hint: 'Czekamy na zatwierdzenie briefu',
    };
  }

  // Check payment
  if (order.paymentStatus !== 'PAID') {
    return {
      label: 'Płatność',
      hint: 'Opłać projekt, żeby wystartować',
    };
  }

  // Check current stage
  switch (order.currentStage) {
    case 'preprod':
      return {
        label: 'Start produkcji',
        hint: 'Przygotowania do zdjęć',
      };
    case 'production':
      return {
        label: 'Sesja zdjęciowa',
        hint: 'Realizacja materiałów',
      };
    case 'postprod':
      return {
        label: 'Montaż i edycja',
        hint: 'Finalizacja materiałów',
      };
    case 'delivery':
      return {
        label: 'Odbiór projektu',
        hint: 'Finalne pliki gotowe',
      };
    default:
      return {
        label: 'W toku',
        hint: 'Projekt realizowany',
      };
  }
}
