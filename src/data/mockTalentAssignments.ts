import { TalentProjectAssignment } from '../types/core';

/**
 * Mock Talent Project Assignments
 * Used for talent assignment tracking, withdraw requests, etc.
 */

export const mockTalentProjectAssignments: TalentProjectAssignment[] = [
  // Example assignment - can be extended as needed
  {
    id: 'assignment-001',
    orderId: 'order-123',
    talentId: 'talent-1',
    talentName: 'John Doe',
    role: 'PHOTOGRAPHER',
    status: 'ACCEPTED',
    assignedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    acceptedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    tasks: ['task-001', 'task-002']
  }
  
  // Add more assignments as needed
  // For withdraw requests, use status: 'WITHDRAW_REQUESTED'
];
