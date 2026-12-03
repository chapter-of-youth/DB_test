-- 마이페이지에서 본인 등급 보여주기
-- Supabase 대시보드 → SQL Editor에 전체를 붙여 넣고 한 번 실행한다. (다시 실행해도 괜찮다)
--
-- members 테이블의 조회 규칙(RLS)은 바꾸지 않는다.
-- 로그인한 사람 본인의 등급 하나만 돌려준다. (members에 줄이 없으면 null)

begin;

create or replace function public.my_grade()
returns text
language sql
stable
security definer          -- members를 관리자만 읽을 수 있으므로 필요
set search_path = ''
as $$
  select m.grade
    from public.members m
   where m.user_id = auth.uid()   -- 화면에서 user_id를 받지 않아 남의 등급은 볼 수 없다
   limit 1;
$$;

revoke all on function public.my_grade() from public, anon;
grant execute on function public.my_grade() to authenticated;

commit;
