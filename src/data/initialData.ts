import { LifeOSData } from '../types';
import defaultAvatar from '../assets/images/user_avatar_profile_1793690966854.jpg';

// Start with a genuinely empty personal workspace. User records are created only
// through the app's own forms and are persisted locally by LifeOSContext.
export const initialData: LifeOSData = {
  profile: {
    name: 'Your Name',
    role: 'Personal Workspace',
    avatarUrl: defaultAvatar,
    dailyFocusGoalMinutes: 120,
    dailyTaskGoalCount: 5,
  },
  tasks: [],
  projects: [],
  goals: [],
  habits: [],
  events: [],
  notes: [],
  focusSessions: [],
  weeklyReviews: [],
};
