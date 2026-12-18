import * as migration_20261216_155127 from './20261216_155127';
import * as migration_20261218_104452_add_supabase_s3_storage_fields from './20261218_104452_add_supabase_s3_storage_fields';

export const migrations = [
  {
    up: migration_20261216_155127.up,
    down: migration_20261216_155127.down,
    name: '20261216_155127',
  },
  {
    up: migration_20261218_104452_add_supabase_s3_storage_fields.up,
    down: migration_20261218_104452_add_supabase_s3_storage_fields.down,
    name: '20261218_104452_add_supabase_s3_storage_fields'
  },
];
