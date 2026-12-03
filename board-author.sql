-- 자유게시판 글·댓글에 작성자 이름 저장하기
-- Supabase 대시보드 → SQL Editor에 전체를 붙여 넣고 한 번 실행한다. (다시 실행해도 괜찮다)
--
-- 화면은 이름을 보내지 않는다. 글이나 댓글이 저장될 때 데이터베이스가
-- 가입할 때 입력한 이름(user_metadata의 name)을 author_name에 채운다.

begin;

alter table public.board          add column if not exists author_name text;
alter table public.board_comments add column if not exists author_name text;

-- 다시 실행할 때를 위해 기존 트리거를 먼저 지운다
drop trigger if exists set_author_name on public.board;
drop trigger if exists set_author_name on public.board_comments;

create or replace function public.set_author_name()
returns trigger
language plpgsql
security definer          -- auth.users를 읽기 위해 필요
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    new.author_name := old.author_name;  -- 수정해도 작성자 이름은 바뀌지 않는다
  else
    -- 화면에서 어떤 값을 보내더라도 덮어쓴다 (다른 사람 이름 사칭 방지)
    new.author_name := coalesce(
      (select nullif(trim(u.raw_user_meta_data ->> 'name'), '')
         from auth.users u
        where u.id = new.user_id),
      '이름 없음');
  end if;
  return new;
end;
$$;

-- 이미 있는 글·댓글에도 이름을 채운다
update public.board t
   set author_name = coalesce(
         (select nullif(trim(u.raw_user_meta_data ->> 'name'), '')
            from auth.users u where u.id = t.user_id),
         '이름 없음')
 where t.author_name is null;

update public.board_comments t
   set author_name = coalesce(
         (select nullif(trim(u.raw_user_meta_data ->> 'name'), '')
            from auth.users u where u.id = t.user_id),
         '이름 없음')
 where t.author_name is null;

create trigger set_author_name
  before insert or update on public.board
  for each row execute function public.set_author_name();

create trigger set_author_name
  before insert or update on public.board_comments
  for each row execute function public.set_author_name();

commit;
