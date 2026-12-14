(() => {
  "use strict";
  const one = s => document.querySelector(s);
  const scroll = one(".scroll"), stage = one(".stage");
  const chapters = [...document.querySelectorAll(".chapters a")];
  const scenes = [...document.querySelectorAll(".scene")];
  const next = one(".next");
  const verse = one(".white h2");
  const touch = matchMedia("(pointer: coarse)").matches;
  const hints = [touch ? "滑动指尖，拨动墨迹" : "移动鼠标，拨动墨迹", "墨点聚散，山形初现", "继续向前，穿过山谷", "纸上留白，字里见山", "小五 · 墨"];
  verse.replaceChildren(...Array.from(verse.textContent, (letter,i) => {
    const mark = document.createElement("span");
    mark.textContent = letter;
    mark.style.setProperty("--delay", i*80+"ms");
    return mark;
  }));
  let last = -1;
  const length = () => Math.max(1, scroll.offsetHeight - stage.offsetHeight);
  function sync() {
    const bounds = scroll.getBoundingClientRect();
    window.inkVisible = bounds.bottom > 0;
    const p = window.inkProgress = Math.min(1, Math.max(0, -bounds.top / length()));
    const i = p < .126 ? 0 : p < .376 ? 1 : p < .64 ? 2 : p < .875 ? 3 : 4;
    if (last === i) return;
    stage.classList.toggle("light", i >= 3);
    scenes.forEach((scene,n) => {
      scene.classList.toggle("here", i===n);
      scene.inert = i!==n;
      scene.setAttribute("aria-hidden",String(i!==n));
      if (n===i) chapters[n].setAttribute("aria-current","step");
      else chapters[n].removeAttribute("aria-current");
    });
    next.href = i === 4 ? "#act1" : "#act"+(i+2);
    next.setAttribute("aria-label",i===4 ? "回到卷首" : "滚动到下一幕");
    one(".next-text").textContent = i===4 ? "重新看卷" : touch ? "上滑看卷" : "向下滚动";
    one(".arr").textContent = i===4 ? "↑" : "↓";
    one(".hint").textContent = hints[i];
    last=i;
  }
  sync();
  window.addEventListener("scroll", sync, {passive:true});
  window.addEventListener("resize", sync);
  function jump(hash) {
    if (!/^#act[1-5]$/.test(hash)) return;
    const target = scroll.offsetTop + (Number(hash.slice(-1))-1) * length()/4;
    window.scrollTo({top:target});
  }
  document.addEventListener("click", e => {
    const anchor = e.target.closest("a");
    if (!anchor || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!/^#act[1-5]$/.test(anchor.hash)) return;
    e.preventDefault();
    jump(anchor.hash);
  });
  window.addEventListener("hashchange", () => jump(location.hash));
  window.addEventListener("load", () => jump(location.hash));
  const money = new Intl.NumberFormat("zh-CN",{minimumFractionDigits:2,maximumFractionDigits:2});
  function tool(id, calculate) {
    const form=one(id), result=form.querySelector("strong"), caption=form.querySelector("output span");
    function refresh() {
      const fields=[...form.querySelectorAll("input")];
      const values=fields.map(f=>f.valueAsNumber);
      const [value, note]=fields.every(f=>f.validity.valid)
        ? calculate(...values)
        : ["—",id==="#evaluation" ? "请填写整数，总数至少为 1" : "请检查数量和单价，金额最多两位小数"];
      result.textContent=value;
      caption.textContent=note;
    }
    form.addEventListener("input", refresh);
    form.addEventListener("submit", e => e.preventDefault());
    refresh();
  }
  tool("#evaluation", (total,correct) => correct > total
    ? ["—","一致条数不能超过评测总数"]
    : [(100*correct/total).toFixed(2)+"%", "准确率 · "+(total-correct)+" 条需核查"]);
  tool("#purchase",(ordered,received,price) => {
    const diff=received-ordered;
    return ["¥"+money.format(Math.round(price*100)*received/100), "试算金额 · "+(diff===0 ? "数量一致" : (diff>0?"多 ":"少 ")+Math.abs(diff)+" 件，待复核")];
  });
})();
