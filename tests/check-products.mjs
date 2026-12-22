// 사용법: node tests/check-products.mjs <products.json 경로>
// 상품 목록이 규칙에 맞는지 검사한다. 틀리면 이유를 출력하고 실패(종료 코드 1)한다.
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";

const file = process.argv[2];
if (!file) {
  console.error("FAIL 사용법: node tests/check-products.mjs <products.json>");
  process.exit(1);
}

const errors = [];
let list;
try {
  list = JSON.parse(readFileSync(file, "utf8"));
} catch (e) {
  console.error(`FAIL JSON을 읽을 수 없음: ${e.message}`);
  process.exit(1);
}

if (!Array.isArray(list)) errors.push("최상위가 배열([])이 아님");
const base = dirname(file);
const seen = new Set();
const LINK_OK = /^https:\/\/(link\.coupang\.com|coupa\.ng)\//;

(Array.isArray(list) ? list : []).forEach((p, i) => {
  const at = `${i + 1}번째 항목`;
  if (!Number.isInteger(p.no) || p.no < 1) errors.push(`${at}: no가 1 이상의 정수가 아님`);
  else if (seen.has(p.no)) errors.push(`${at}: 번호 ${p.no} 중복`);
  else seen.add(p.no);
  if (typeof p.name !== "string" || !p.name.trim()) errors.push(`${at}: name이 비어 있음`);
  if (typeof p.image !== "string" || !existsSync(join(base, p.image))) errors.push(`${at}: 사진 파일 없음 (${p.image})`);
  if (typeof p.link !== "string" || (p.link !== "" && !LINK_OK.test(p.link)))
    errors.push(`${at}: link는 "" 또는 쿠팡파트너스 주소(link.coupang.com, coupa.ng)여야 함`);
  if ("price" in p) errors.push(`${at}: 가격(price)은 적지 않기로 함`);
});

if (errors.length) {
  errors.forEach((e) => console.error("FAIL " + e));
  process.exit(1);
}
console.log(`OK ${list.length} products`);
