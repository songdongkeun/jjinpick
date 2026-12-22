// 찐쓸템픽 상품 목록: products.json을 읽어 카드로 그린다. 새 번호가 위.
(function () {
  const list = document.getElementById("list");
  const empty = document.getElementById("empty");
  const q = document.getElementById("q");
  let items = [];

  function card(p) {
    const li = document.createElement("li");
    const has = typeof p.link === "string" && p.link !== "";
    const el = document.createElement(has ? "a" : "div");
    el.className = "card" + (has ? "" : " off");
    if (has) {
      el.href = p.link;
      el.target = "_blank";
      el.rel = "sponsored nofollow noopener";
    } else {
      el.setAttribute("aria-disabled", "true");
    }

    const img = document.createElement("img");
    img.className = "thumb";
    img.src = p.image;
    img.alt = "";
    img.loading = "lazy";
    img.onerror = function () {
      const ph = document.createElement("div");
      ph.className = "thumb-ph";
      img.replaceWith(ph);
    };

    const body = document.createElement("div");
    body.className = "body";
    const no = document.createElement("span");
    no.className = "no";
    no.textContent = p.no + "번";
    const name = document.createElement("p");
    name.className = "name";
    name.textContent = p.name;
    const go = document.createElement("span");
    go.className = "go";
    go.textContent = has ? "쿠팡에서 보기 ›" : "링크 준비 중";
    body.append(no, name, go);

    el.append(img, body);
    li.append(el);
    return li;
  }

  // "12", "12번", " 12 번 " → 번호 12만. 그 밖에는 이름에 포함되는지.
  function match(p, raw) {
    const s = raw.replace(/\s+/g, "").toLowerCase();
    if (!s) return true;
    const num = s.match(/^(\d+)번?$/);
    if (num) return p.no === Number(num[1]);
    return p.name.replace(/\s+/g, "").toLowerCase().includes(s);
  }

  function render() {
    const shown = items.filter((p) => match(p, q.value));
    list.replaceChildren(...shown.map(card));
    if (items.length === 0) {
      empty.textContent = "곧 첫 번째 찐템이 올라와요 🙌";
      empty.hidden = false;
    } else if (shown.length === 0) {
      empty.textContent = "찾는 상품이 없어요. 번호를 다시 확인해 주세요.";
      empty.hidden = false;
    } else {
      empty.hidden = true;
    }
  }

  q.addEventListener("input", render);

  fetch("products.json", { cache: "no-store" })
    .then((r) => r.json())
    .then((data) => {
      items = (Array.isArray(data) ? data : []).slice().sort((a, b) => b.no - a.no);
      const pre = new URLSearchParams(location.search).get("q");
      if (pre) q.value = pre;
      render();
    })
    .catch(() => {
      empty.textContent = "목록을 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.";
      empty.hidden = false;
    });
})();
