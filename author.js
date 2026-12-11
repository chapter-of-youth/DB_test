// 작성자 이름 정하기 (여러 화면에서 함께 쓰는 공통 함수)
//
// 1. 회원가입 때 받은 이름(user_metadata.name)이 있으면 그 이름
// 2. 없으면 로그인한 이메일의 @ 앞부분
// 둘 다 없으면 "익명"
//
// 사용법: const name = getAuthorName(session.user);
function getAuthorName(user) {
  const meta = (user && user.user_metadata) || {};
  const name = typeof meta.name === "string" ? meta.name.trim() : "";
  if (name) return name;
  const emailId = ((user && user.email) || "").split("@")[0].trim();
  return emailId || t("common.anonymous");
}
