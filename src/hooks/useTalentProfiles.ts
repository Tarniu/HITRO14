import { useMemo } from 'react';
import { TalentProfile, User } from '../App';
import { mockTalents } from '../data/mockTalents';
import { useUser } from '../contexts/UserContext';

/**
 * Hook that returns talent profiles with synchronized user data
 * This ensures that when a talent updates their profile (name, avatar, etc.),
 * the changes are reflected in the talent directory and admin views
 */
export function useTalentProfiles(): TalentProfile[] {
  const { users } = useUser();

  return useMemo(() => {
    return mockTalents.map(talent => {
      // Find the corresponding user
      const user = users.find(u => u.id === talent.userId);
      
      if (!user) {
        // If no user found, return talent as-is
        return talent;
      }

      // Merge user data with talent profile
      // User data takes precedence for name and avatar
      return {
        ...talent,
        name: user.name || talent.name,
        avatar: user.avatarUrl || user.avatar || talent.avatar,
      };
    });
  }, [users]);
}

/**
 * Get a single talent profile with synchronized user data
 */
export function useTalentProfile(talentId: string): TalentProfile | undefined {
  const talents = useTalentProfiles();
  return talents.find(t => t.id === talentId);
}
