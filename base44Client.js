import { createClient } from '@base44/sdk';
// import { getAccessToken } from '@base44/sdk/utils/auth-utils';

// Create a client with authentication required
export const base44 = createClient({
  appId: "68d832c79be2db66d5c1de59", 
  requiresAuth: true // Ensure authentication is required for all operations
});
