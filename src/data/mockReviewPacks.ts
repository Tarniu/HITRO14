/**
 * MOCK REVIEW PACKS - Przykładowe dane
 */

import { ReviewPack } from '../types/core';

export const mockReviewPacks: ReviewPack[] = [
  // Review Pack #1 - Video pierwszej wersji (SENT, czeka na klienta)
  {
    id: 'rp_001',
    orderId: 'order_1',
    taskId: 'task_client_approval_v1',
    versionId: 'v1',
    
    title: 'Review wideo promocyjnego - wersja 1',
    description: 'Pierwsza wersja wideo promocyjnego. Proszę sprawdzić czy pasuje ton, tempo i ogólny przekaz.',
    fileUrl: 'https://example.com/video_v1.mp4',
    fileType: 'VIDEO',
    thumbnailUrl: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=400',
    
    createdBy: 'pm_001',
    createdByName: 'Anna Kowalska',
    createdByRole: 'PM',
    createdAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(), // 20h temu
    
    status: 'SENT',
    
    slaHours: 48,
    dueAt: new Date(Date.now() + 28 * 60 * 60 * 1000).toISOString(), // Za 28h
    sentAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
    
    approvalOwnerId: 'client_001',
    approvalOwnerName: 'Jan Nowak',
    approvalOwnerRole: 'APPROVAL_OWNER',
    
    reviewers: [
      {
        userId: 'stakeholder_001',
        userName: 'Piotr Marketing',
        role: 'REVIEWER',
        status: 'PENDING',
      },
      {
        userId: 'stakeholder_002',
        userName: 'Ewa Brand Manager',
        role: 'REVIEWER',
        status: 'PENDING',
      },
    ],
    
    questions: [
      {
        id: 'q1',
        question: 'Czy ton wideo pasuje do naszej marki?',
        type: 'YES_NO',
        required: true,
        answers: [],
      },
      {
        id: 'q2',
        question: 'Oceń tempo wideo (1-5)',
        type: 'RATING',
        required: false,
        answers: [],
      },
      {
        id: 'q3',
        question: 'Dodatkowe uwagi',
        type: 'TEXT',
        required: false,
        answers: [],
      },
    ],
    
    comments: [],
    decisionHistory: [],
    
    gracePolicy: 'AUTO_ESCALATE',
    
    updatedAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
  },
  
  // Review Pack #2 - OVERDUE (przekroczono deadline)
  {
    id: 'rp_002',
    orderId: 'order_2',
    taskId: 'task_client_approval_final',
    versionId: 'final',
    
    title: 'FINAL REVIEW - Wideo korporacyjne',
    description: 'Ostateczna wersja przed publikacją. Wymaga pilnej decyzji!',
    fileUrl: 'https://example.com/corporate_final.mp4',
    fileType: 'VIDEO',
    
    createdBy: 'pm_002',
    createdByName: 'Tomasz PM',
    createdByRole: 'PM',
    createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(), // 3 dni temu
    
    status: 'IN_REVIEW',
    
    slaHours: 48,
    dueAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 24h temu (OVERDUE!)
    sentAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
    
    approvalOwnerId: 'client_002',
    approvalOwnerName: 'Katarzyna Biznes',
    approvalOwnerRole: 'APPROVAL_OWNER',
    
    reviewers: [],
    
    questions: [
      {
        id: 'q1',
        question: 'Czy możemy publikować?',
        type: 'YES_NO',
        required: true,
        answers: [],
      },
    ],
    
    comments: [
      {
        id: 'c1',
        reviewPackId: 'rp_002',
        authorId: 'client_002',
        authorName: 'Katarzyna Biznes',
        text: 'Czekam na feedback od CEO...',
        createdAt: new Date(Date.now() - 30 * 60 * 60 * 1000).toISOString(),
      },
    ],
    
    decisionHistory: [],
    
    gracePolicy: 'AUTO_ESCALATE',
    escalatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    escalatedTo: 'pm_002',
    
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  
  // Review Pack #3 - Client poprosił o więcej czasu
  {
    id: 'rp_003',
    orderId: 'order_3',
    taskId: 'task_client_approval_v2',
    versionId: 'v2',
    
    title: 'Review po poprawkach - wersja 2',
    description: 'Poprawiona wersja według Twoich uwag z v1.',
    fileUrl: 'https://example.com/promo_v2.mp4',
    fileType: 'VIDEO',
    
    createdBy: 'pm_001',
    createdByName: 'Anna Kowalska',
    createdByRole: 'PM',
    createdAt: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
    
    status: 'SENT',
    
    slaHours: 48,
    dueAt: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(), // Za 12h
    sentAt: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
    
    approvalOwnerId: 'client_003',
    approvalOwnerName: 'Michał Startup',
    approvalOwnerRole: 'APPROVAL_OWNER',
    
    reviewers: [],
    questions: [],
    comments: [],
    decisionHistory: [],
    
    gracePolicy: 'AUTO_ESCALATE',
    
    // Client poprosił o więcej czasu
    extensionRequested: true,
    extensionRequestedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    extensionReason: 'Muszę zebrać feedback od naszych klientów, którzy występują w filmie. Potrzebuję 2 dodatkowych dni.',
    extensionProposedDueAt: new Date(Date.now() + 60 * 60 * 60 * 1000).toISOString(), // +2.5 dni
    extensionStatus: 'PENDING',
    
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  
  // Review Pack #4 - APPROVED (zatwierdzone)
  {
    id: 'rp_004',
    orderId: 'order_4',
    taskId: 'task_client_approval_v1',
    versionId: 'v1',
    
    title: 'Review animacji produktowej',
    description: 'Pierwsza wersja animacji',
    fileUrl: 'https://example.com/animation_v1.mp4',
    fileType: 'VIDEO',
    
    createdBy: 'pm_003',
    createdByName: 'Paweł Director',
    createdByRole: 'PM',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 dni temu
    
    status: 'APPROVED',
    
    slaHours: 48,
    dueAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    sentAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    completedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), // 4 dni temu
    
    approvalOwnerId: 'client_004',
    approvalOwnerName: 'Agnieszka Product',
    approvalOwnerRole: 'APPROVAL_OWNER',
    
    reviewers: [],
    questions: [],
    comments: [
      {
        id: 'c1',
        reviewPackId: 'rp_004',
        authorId: 'client_004',
        authorName: 'Agnieszka Product',
        text: 'Super! Dokładnie tego potrzebowaliśmy.',
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
    
    decisionHistory: [
      {
        id: 'dec_001',
        decidedBy: 'client_004',
        decidedByName: 'Agnieszka Product',
        decision: 'APPROVED',
        notes: 'Wszystko wygląda świetnie, zatwierdzam do publikacji!',
        timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
    
    gracePolicy: 'AUTO_ESCALATE',
    
    updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  
  // Review Pack #5 - CHANGES REQUESTED
  {
    id: 'rp_005',
    orderId: 'order_5',
    taskId: 'task_client_approval_draft',
    versionId: 'draft',
    
    title: 'Szkic konceptu kreatywnego',
    description: 'Wstępny szkic do konsultacji kierunku',
    fileUrl: 'https://example.com/concept_draft.pdf',
    fileType: 'PDF',
    
    createdBy: 'pm_001',
    createdByName: 'Anna Kowalska',
    createdByRole: 'PM',
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    
    status: 'CHANGES_REQUESTED',
    
    slaHours: 72, // Dłuższy SLA dla konceptu
    dueAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    sentAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    
    approvalOwnerId: 'client_005',
    approvalOwnerName: 'Robert Kreatywny',
    approvalOwnerRole: 'APPROVAL_OWNER',
    
    reviewers: [
      {
        userId: 'stakeholder_003',
        userName: 'Zofia Creative Director',
        role: 'REVIEWER',
        status: 'CHANGES',
        respondedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
        notes: 'Pomysł dobry, ale zmieńmy kolorystykę',
      },
    ],
    
    questions: [],
    comments: [
      {
        id: 'c1',
        reviewPackId: 'rp_005',
        authorId: 'client_005',
        authorName: 'Robert Kreatywny',
        text: 'Kierunek dobry, ale chcielibyśmy bardziej nowoczesny look.',
        createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
    
    decisionHistory: [
      {
        id: 'dec_002',
        decidedBy: 'client_005',
        decidedByName: 'Robert Kreatywny',
        decision: 'CHANGES_REQUESTED',
        notes: 'Prosimy o: 1) Bardziej nowoczesną kolorystykę, 2) Dodatkowy slajd z case study',
        timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
    
    gracePolicy: 'AUTO_ESCALATE',
    
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
];
