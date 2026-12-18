


import {
    DB_FILE_NAME
} from '$app/env/private';

import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';

const client = createClient({ url: DB_FILE_NAME! });

export const db = drizzle({ client });
