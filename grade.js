// '우수' 회원 이름 옆에 왕관 붙이기 (여러 화면에서 함께 쓰는 공통 함수)
//
// 데이터베이스 함수 excellent_user_ids(member-grade-crown.sql)로 우수 회원을 확인한다.
//
// 사용법:
//   const excellent = await getExcellentUsers(supabaseClient, [post.user_id]);
//   element.textContent = withCrown(name, post.user_id, excellent);

const CROWN = " 👑";

// 주어진 user_id 중 우수 회원만 담은 Set을 돌려준다.
// 조회에 실패해도 이름은 보여야 하므로 빈 Set을 돌려준다.
async function getExcellentUsers(client, userIds) {
  const ids = [...new Set(userIds.filter(Boolean))];
  if (ids.length === 0) return new Set();
  try {
    const { data, error } = await client.rpc("excellent_user_ids", { ids: ids });
    if (error) throw error;
    return new Set(data || []);
  } catch (err) {
    console.warn("우수 회원 확인 실패:", err.message);
    return new Set();
  }
}

function withCrown(name, userId, excellent) {
  return excellent.has(userId) ? name + CROWN : name;
}
