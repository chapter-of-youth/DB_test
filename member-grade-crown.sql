-- '우수' 회원 이름 옆에 왕관 보여주기
-- Supabase 대시보드 → SQL Editor에 전체를 붙여 넣고 한 번 실행한다. (다시 실행해도 괜찮다)
--
-- members 테이블의 조회 규칙(RLS)은 바꾸지 않는다.
-- 화면이 물어본 user_id 중에서 '우수' 회원의 user_id만 돌려준다. (이메일 등 다른 정보는 나가지 않는다)

begin;

create or replace function public.excellent_user_ids(ids uuid[])
returns setof uuid
language sql
stable
security definer          -- members를 관리자만 읽을 수 있으므로 필요
set search_path = ''
as $$
  select m.user_id
    from public.members m
   where m.user_id = any(ids)
     and m.grade = '우수';
$$;

revoke all on function public.excellent_user_ids(uuid[]) from public;
grant execute on function public.excellent_user_ids(uuid[]) to anon, authenticated;

commit;
