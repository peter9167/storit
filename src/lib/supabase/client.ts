import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    'Supabase URL 또는 Anon Key가 설정되지 않았습니다. ' +
    '인증 및 데이터 저장 기능이 비활성화됩니다.'
  );
}

export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// 헬퍼 함수: Supabase가 설정되었는지 확인
export function isSupabaseConfigured(): boolean {
  return supabase !== null;
}
