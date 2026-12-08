-- 새 댓글 알림 (comment-notify.js)
-- Supabase 대시보드 → SQL Editor에 전체를 붙여 넣고 한 번 실행한다. (다시 실행해도 괜찮다)
--
-- board_comments에 새 줄이 추가되면 실시간(postgres_changes)으로 알려주도록 켠다.
-- 알림은 그 댓글을 조회(select)할 수 있는 사람에게만 간다. 조회 규칙(RLS)은 바꾸지 않는다.

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
     where pubname = 'supabase_realtime'
       and schemaname = 'public'
       and tablename = 'board_comments'
  ) then
    alter publication supabase_realtime add table public.board_comments;
  end if;
end $$;
