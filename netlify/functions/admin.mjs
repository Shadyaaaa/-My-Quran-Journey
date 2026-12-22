import { getUser, admin, verifyRequestOrigin } from '@netlify/identity';
import { getStore } from '@netlify/blobs';
import { adminHandler } from '../lib/handlers.mjs';

export default req => adminHandler({ getUser, admin, checkOrigin: verifyRequestOrigin, store: getStore({ name: 'families', consistency: 'strong' }) })(req);
export const config = { path: '/api/admin' };
