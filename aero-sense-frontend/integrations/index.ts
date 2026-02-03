/**
 * Integrations Index
 * Re-exports all integration providers and contexts
 */

// Member type for authentication (simplified for no-auth mode)
export interface Member {
    _id: string;
    contactId?: string;
    loginEmail?: string;
    nickname?: string;
    profile?: {
        firstName?: string;
        lastName?: string;
        photo?: string;
    };
}

// Simplified getCurrentMember (returns null since no auth is required)
export async function getCurrentMember(): Promise<Member | null> {
    // No authentication required per project requirements
    return null;
}

export { MemberProvider } from './members/memberprovider';
export { useMember } from './members/membercontext';
export { MemberContext } from './members/membercontext';
export type { MemberState, MemberActions, MemberContextType } from './members/membercontext';
export { BaseCrudService } from './BaseCrudService';


