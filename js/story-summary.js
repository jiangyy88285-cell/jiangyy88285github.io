(() => {
  "use strict";
  const axes = ["공감", "책임", "행동", "신중", "신뢰"];
  // Editorial story weights (1–5), not a psychological assessment.
  const choices = [
    ["restaurantStay","첫 식탁",{stay:["소신을 지키며 사장을 설득한다",[4,4,4,2,4]],leave:["식당을 떠나려 한다",[3,3,3,5,2]]}],
    ["firstHomeChoice","첫 귀향의 갈림길",{home:["가족에게 돌아갈 표를 산다",[4,4,4,5,3]],stay:["빚을 갚기 위해 남으려 한다",[2,4,3,3,2]]}],
    ["prosperityDecision","귀향과 생계",{stay:["식당에 남아 돈을 번다",[2,3,3,4,2]],home:["가족에게 돌아가려 한다",[4,4,3,5,3]]}],
    ["chiliWater","고추 물",{fake:["가짜 고추 물을 만든다",[5,4,4,4,4]],real:["진짜 고추 물을 만든다",[1,2,2,5,2]]}],
    ["chiliRetaliation","보복에 동참할 것인가",{go:["고춧가루를 뿌리러 간다",[2,2,5,1,3]],decline:["보복에 동참하지 않는다",[4,4,2,5,3]]}],
    ["grenadeChoice","발치의 수류탄",{throw:["주워서 되던진다",[4,5,5,2,3]],leave:["줍지 않는다",[2,2,1,5,2]]}],
    ["saifChallenge","사이프의 도전",{withdraw:["그만두고 돌아간다",[3,3,2,5,3]],insist:["끝까지 도전한다",[3,4,5,2,4]]}],
    ["saifTrunk","열린 짐칸",{hide:["짐칸에 숨어 따라간다",[4,3,5,1,4]],stay:["그 자리에 남는다",[3,3,2,5,3]]}],
    ["potatoConfession","감자에 대한 추궁",{admit:["자신이 넣었다고 인정한다",[5,5,4,2,4]],deny:["끝까지 부인한다",[2,2,2,5,2]]}],
    ["childrenRescue","아이들과의 탈출",{save:["아이들을 데리고 탈출한다",[5,5,5,2,5]],self:["사이프와 둘이 탈출한다",[2,3,3,5,3]]}],
    ["mouthChoice","마지막 두 마디",{open:["입을 벌린다",[3,3,3,4,5]],closed:["입을 벌리지 않는다",[3,3,4,3,1]]}]
  ];
  const endings = {
    A:{title:"돌아오지 못한 세 사람",line:"살아남기 위해 내린 선택도, 전쟁 속 안전을 보장하지는 못했다.",body:"진짜 고추 물을 만들었던 선택은 이후의 재회에서 세 사람을 구해 주지 못한다. 서복과 마준생, 사이프는 모두 돌아오지 못한다.",image:"prison-za-reunion-2.jpg"},
    B:{title:"멈춰 버린 탈출",line:"한순간의 선택 앞에, 세 사람의 시간도 멈췄다.",body:"발치에 떨어진 수류탄을 되던지지 않는다. 탈출은 그 자리에서 끝나고, 세 사람 모두 살아남지 못한다.",image:"prison-grenade-2.jpg"},
    C:{title:"침묵 뒤의 총성",line:"두려움 속에서 부인한 대답은 끝내 누구도 지켜 주지 못했다.",body:"싹 난 감자에 대한 추궁을 끝까지 부인한다. 교장의 총구는 서복과 마준생, 사이프를 향하고, 세 사람 모두 희생된다.",image:"prison-potato-confession-3.jpg"},
    D:{title:"한 그릇이 이어 준 재회",line:"이십 년 뒤, ‘서복 후이판’이라는 이름으로 기억이 돌아왔다.",body:"아이들을 데리고 국경을 넘고, 자이드의 말에 입을 벌린 서복은 살아서 귀국한다. 오랜 세월 뒤 룽 식당에서 아이들의 구조 소식을 듣고, 요리사가 된 사이프를 다시 만난다.",image:"prison-reunion-d-4.jpg"},
    E:{title:"남겨진 아이들",line:"서복과 사이프는 떠났지만, 다른 아이들은 그곳에 남았다.",body:"아이들을 데려가지 않기로 한다. 며칠 뒤 깊은 밤, 서복과 사이프는 쇠창살을 열고 함께 도망친다. 다른 아이들은 그곳에 영원히 남겨진다.",image:"prison-self-escape-e-3.jpg"},
    F:{title:"고목 아래의 마지막",line:"그와 아무 상관도 없던 전쟁이, 끝내 그의 삶을 삼켰다.",body:"아이들을 구하려 했지만, 총구 앞에서 입을 벌리지 않는다. 서복은 고목 아래 쓰러지고 아이들은 다시 끌려간다. 그는 이 전쟁에서 끝내 벗어나지 못한다.",image:"prison-mouth-choice-3.jpg"}
  };
  const esc = value => String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function readDecisions() {
    let saved={};try {saved=JSON.parse(sessionStorage.getItem("storyDecisions")||"{}");}catch{}
    let prosperity;try {prosperity=sessionStorage.getItem("prosperityDecision");}catch{}
    return {...(saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {}),...window.storyDecisions,prosperityDecision:window.prosperityDecision||prosperity};
  }
  function profile(decisions,ending) {
    const lastKey={A:"grenadeChoice",B:"grenadeChoice",C:"potatoConfession",D:"mouthChoice",E:"childrenRescue",F:"mouthChoice"}[ending]||"mouthChoice";
    const stop=choices.findIndex(c=>c[0]===lastKey);
    const rows=choices.slice(0,stop+1).flatMap(([key,label,options])=>options[decisions[key]] ? [{key,label,value:decisions[key],text:options[decisions[key]][0],weights:options[decisions[key]][1]}] : []);
    const frames=rows.map((row,i)=>({row,scores:axes.map((_,a)=>Math.round(rows.slice(0,i+1).reduce((s,r)=>s+r.weights[a],0)/(i+1)*20))}));
    return {rows,frames,scores:frames.at(-1)?.scores||[0,0,0,0,0]};
  }
  function radar(scores) {
    const point=(i,r)=>[240+Math.sin(i*Math.PI*2/5)*r,220-Math.cos(i*Math.PI*2/5)*r];
    const points=values=>values.map((v,i)=>point(i,145*v/100).join(',')).join(' ');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 440" role="img" aria-label="공감 책임 행동 신중 신뢰의 선택 경향"><title>이야기 속 선택의 다섯 방향</title>${[20,40,60,80,100].map(v=>`<polygon points="${points(Array(5).fill(v))}" fill="none" stroke="#183b65" stroke-opacity=".15"/>`).join('')}${axes.map((a,i)=>{const p=point(i,145),t=point(i,186);return `<path d="M240 220L${p.join(' ')}" stroke="#183b65" stroke-opacity=".15"/><text x="${t[0]}" y="${t[1]}" text-anchor="middle" dominant-baseline="middle" fill="#183b65" font-size="17" font-family="serif">${a}</text>`}).join('')}<polygon points="${points(scores)}" fill="#71919a" fill-opacity=".24" stroke="#386c7c" stroke-width="2.5"/>${scores.map((v,i)=>{const p=point(i,145*v/100);return `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#386c7c"/>`}).join('')}</svg>`;
  }
  window.recordStoryDecision=(key,value)=>{
    const merged=readDecisions();delete merged.prosperityDecision;
    window.storyDecisions={...merged,[key]:value};
    try{sessionStorage.setItem("storyDecisions",JSON.stringify(window.storyDecisions));}catch{}
  };
  window.storySummaryData={axes,choices,endings,profile,radar};
  window.showStoryFinale=async(previous=null,{ending=window.pendingStoryEnding?.ending,preview=false}={})=>{
    if (!endings[ending]) return false;
    const existing=document.querySelector('.story-summary'); if(existing) return true;
    const data=profile(readDecisions(),ending);
    const scene=document.createElement('section');scene.className='story-summary';scene.lang='ko';scene.tabIndex=-1;scene.dataset.ending=ending;
    scene.setAttribute('aria-label','룽 식당 · 이야기의 끝에서');
    const image=(name,alt,cls='')=>`<img class="${cls}" src="../js/images/${name}" alt="${alt}" loading="lazy">`;
    const panel=(id,title,content)=>`<section class="summary-chapter"><h2><button class="story-option summary-toggle" type="button" aria-expanded="false" aria-controls="summary-${id}" data-panel="${id}">${title}</button></h2><div class="summary-panel" id="summary-${id}" hidden>${content}</div></section>`;
    const collage=(a,b,text)=>`<div class="summary-collage">${image(a[0],a[1],'summary-photo photo-left')}<div class="summary-reading">${text}</div>${image(b[0],b[1],'summary-photo photo-right')}</div>`;
    scene.innerHTML=`<div class="summary-paper"><main class="summary-chapters">
      ${panel('people','그들은……',`<div class="summary-people-scatter">
        <div class="summary-scatter-photos" aria-label="고향을 떠난 사람들의 사진">
        ${[[0,0,185,209,23.5,0,15,-3],[0,212,237,188,4,30,18,2],[0,402,185,277,10,57,14,-2],[186,0,246,207,60.5,1,18,3],[434,0,240,365,79,29,15,-2],[372,660,302,238,74,61,18,2],[0,680,174,216,27.5,81,14,3],[490,915,184,285,57.5,80,14,-3]].map(([x,y,w,h,left,top,width,angle])=>`<figure style="--left:${left}%;--top:${top}%;--width:${width}%;--angle:${angle}deg;aspect-ratio:${w}/${h}"><img src="../js/images/summary-people-collage.jpg" alt="" loading="eager" style="width:${675/w*100}%;left:${-x/w*100}%;top:${-y/h*100}%"></figure>`).join('')}
        </div>
        <div class="summary-reading summary-scatter-copy"><p>그들은 전쟁에서 살아남은 사람들입니다. 집을 잃은 아이들이자, 사랑하는 가족을 잃은 부모이며, 고향을 떠날 수밖에 없었던 평범한 사람들입니다. 한때 그들도 우리처럼 평범한 일상과 익숙한 거리, 그리고 미래에 대한 기대를 품고 살았습니다. 그러나 전쟁은 이 모든 것을 바꾸어 놓았습니다.</p><p>전쟁의 불길이 차츰 잦아들어도, 그들은 여전히 무너진 집과 되돌릴 수 없는 상실, 그리고 불확실한 내일을 마주해야 합니다. 누군가는 고향으로 돌아가기를 선택하고, 누군가는 낯선 땅에서 새롭게 뿌리를 내리며, 누군가는 끝내 이루어질 수 없는 재회를 평생 기다립니다.</p></div>
      </div>`)}
      ${panel('survivors','살아남은 그들',`<div class="summary-people-lead"><strong>우리에게 이야기는 끝났습니다.</strong><strong>그들에게 삶은 이제 시작입니다.</strong></div><div class="summary-people-details"><div class="summary-reading"><p>이야기는 끝났지만, 그들의 삶은 여전히 계속됩니다.</p><p>2025년 전 세계 약 1,470만 명의 난민과 국내실향민이 고향으로 돌아갔습니다. 하지만 고향으로 돌아간다고 해서 예전의 삶으로 돌아가는 것은 아닙니다. 시리아에서는 조사에 참여한 귀환 난민과 국내실향민의 약 15%가 돌아와 보니 집이 파괴되어 있었다고 답했습니다. 익숙했던 거리와 집, 일상의 일부는 이미 사라져 버렸습니다.</p><p>누군가는 폐허 속에서 집을 다시 짓고, 누군가는 낯선 나라에서 새로운 삶을 시작하며, 누군가는 여전히 가족과 다시 만날 날을 기다립니다. 그들에게 전쟁의 영향은 총성이 멎는다고 사라지지 않습니다.</p><p>그들은 전쟁의 생존자이자, 한때 우리와 마찬가지로 가족과 꿈, 평범한 일상을 지녔던 사람들입니다.</p><p>살아남았다는 것은 고통이 끝났다는 뜻이 아닙니다. 또 다른 고단한 삶의 시작입니다.</p><div class="summary-people-sources"><p>자료 출처</p><ul><li>1,470만 명의 귀환: UNHCR, <a href="https://www.unhcr.org/global-trends" target="_blank" rel="noopener noreferrer">Global Trends 2025</a> (2026년 6월).</li><li>시리아의 조사 대상 귀환민 약 15%가 주택 파괴를 보고: UNHCR, <a href="https://dataviz.unhcr.org/product-gallery/2025/12/coming-home/" target="_blank" rel="noopener noreferrer">Coming Home</a> (2025년 12월).</li></ul></div></div></div>`)}
      ${panel('waiting','아직 대피하지 못한 그들',`<div class="summary-reading summary-waiting-copy"><p>그들은 여전히 전쟁 속에서 살아가는 사람들입니다. 누군가는 고령이나 질병 때문에 떠날 수 없고, 누군가는 경제적 여건이 부족해 피란하지 못하며, 누군가는 가족과 고향을 지키기 위해 남기를 선택합니다.</p><p>익숙했던 거리가 폐허가 되고 식량과 물, 의료 자원이 점점 부족해질 때, 평범했던 일상마저 먼 소망이 됩니다. 그들에게 생존은 더 이상 당연한 일이 아니라, 매일 마주해야 하는 어려운 과제입니다.</p><p>모든 사람에게 전쟁을 피해 떠날 기회가 주어지는 것은 아닙니다. 모든 사람에게 선택할 권리가 있는 것도 아닙니다.</p><p class="summary-waiting-emphasis"><strong>세상의 시선이 서서히 멀어져도, 그들은 여전히 그 안에 있습니다.</strong></p><h3>실제 통계 | 여전히 자국 안에 머무는 사람들</h3><p>유엔난민기구(UNHCR)에 따르면, 2025년 말 기준 전 세계 약 6,870만 명이 분쟁과 폭력으로 인해 자국 내에서 삶의 터전을 잃었습니다. 이들은 집을 떠났지만 국경을 넘지는 않은 국내실향민으로, 여전히 생존과 안전의 문제에 직면해 있습니다.</p></div><section class="summary-idp-chart" aria-label="2025년 말 분쟁과 폭력으로 인한 국내실향민 통계"><p class="summary-idp-eyebrow">INTERNALLY DISPLACED PEOPLE</p><strong class="summary-idp-total" data-idp-total>0</strong><p>전 세계 분쟁과 폭력으로 인한 국내실향민 수</p><hr><h3>국가별 국내실향민 수 비교</h3><p class="summary-note">2025년 말 기준 · 단위: 만 명</p>${[['수단 / Sudan',910],['콜롬비아 / Colombia',720],['시리아 / Syria',600],['예멘 / Yemen',480],['아프가니스탄 / Afghanistan',440]].map(([label,value])=>`<div class="summary-idp-row" data-value="${value}"><div class="summary-idp-label"><span>${label}</span><strong data-idp-value>0만 명</strong></div><div class="summary-idp-track"><span class="summary-idp-fill"></span></div></div>`).join('')}<p class="summary-note summary-idp-source">자료: <a href="https://www.unhcr.org/global-trends" target="_blank" rel="noopener noreferrer">UNHCR · Global Trends 2025</a>, <a href="https://www.nrc.no/news/2026/conflict-and-violence-become-the-leading-driver-of-internal-displacements" target="_blank" rel="noopener noreferrer">NRC / IDMC · Global Report on Internal Displacement 2026</a></p></section>`)}
      ${panel('peace','평화로 돌아온 그들',`<div class="summary-reading summary-peace-stories"><article><h3>01. Waled — 다시 미래를 품다</h3><p class="summary-peace-route">시리아 → 키프로스</p><blockquote><strong>“아이들이 학교에 다니며 교육을 받고, 미래에 희망을 품을 수 있어 기쁩니다.”</strong></blockquote><p>Waled와 아내 Hana는 시리아에서 식당을 운영했습니다. 그러나 전쟁으로 여덟 자녀와 함께 고향을 떠나야 했습니다. 키프로스에 도착한 뒤 삶을 다시 일구는 일은 쉽지 않았지만, 아이들은 마침내 비교적 안전한 환경에서 교육을 받을 수 있게 되었습니다. 이들에게 평화란 아이들이 자신만의 미래를 가질 수 있다는 뜻입니다.</p><p class="summary-peace-source">출처: 유엔난민기구(UNHCR), Waled와 Hana의 실제 인터뷰 · <a href="https://www.unhcr.org/cy/news/stories/meet-waled-and-hana-parents-8-children-former-restaurateurs-refugees-idlib-syria" target="_blank" rel="noopener noreferrer">UNHCR Cyprus</a></p></article><article><h3>02. Ekhlas — 삶의 의미를 다시 찾다</h3><p class="summary-peace-route">수단 → 미국</p><blockquote><strong>“난민도 다른 사람들과 마찬가지로, 그저 안전한 곳에서 살고 싶을 뿐입니다.”</strong></blockquote><p>수단을 떠나 피란한 Ekhlas는 미국에서 다시 교육을 받기 시작했습니다. 고등학교와 대학을 졸업한 뒤 대학원에서 학업을 이어 갔습니다. 이후 자신에게 도움을 주었던 학교로 돌아가 자원봉사 교사로 일하며, 자신을 받아 준 지역사회에 보답했습니다.</p><p class="summary-peace-source">출처: 유엔난민기구(UNHCR), Ekhlas의 실제 인터뷰 · <a href="https://www.unhcr.org/us/node/26297" target="_blank" rel="noopener noreferrer">UNHCR US</a></p></article><article><h3>03. Raed — 두려움 없는 삶</h3><p class="summary-peace-route">시리아 → 스페인</p><p>2025년 6월, Raed는 아내와 두 딸과 함께 스페인에 재정착했습니다. 전쟁과 피란을 겪은 두 아이는 마침내 다시 학교에 다니며 새로운 언어를 배우기 시작했습니다. 두 아이는 각각 의사와 조종사가 되는 꿈을 키우고 있습니다.</p><p>Raed에게 아이들이 두려움 없이 자랄 수 있다는 안전감은 하나의 ‘보물’입니다.</p><p class="summary-peace-source">출처: 유엔난민기구(UNHCR), <a href="https://www.unhcr.org/europe/news/stories/aleppo-barcelona-renewed-hope-syrian-refugee-family" target="_blank" rel="noopener noreferrer">From Aleppo to Barcelona · UNHCR Europe</a></p></article></div>`)}
      ${panel('memory','PTSD를 안고 살아가는 그들',`<div class="summary-reading summary-ptsd-copy"><p>그들은 이미 전장을 떠났지만, 전쟁은 아직 그들을 떠나지 않은 듯합니다.</p><p>갑작스러운 소리, 밤마다 되풀이되는 악몽, 익숙한 냄새, 심지어 평범한 일상의 한 장면마저도 과거의 상처를 되살릴 수 있습니다. 안전한 곳에 있어도 어떤 이들은 여전히 두려움과 불안에서 벗어나기 어렵습니다.</p><p>심각한 외상 사건을 겪은 뒤 나타날 수 있는 이러한 정신건강 문제를 외상 후 스트레스 장애(PTSD)라고 합니다. 일부 전쟁 생존자에게 신체적으로 전장을 떠났다는 것이 마음까지 그곳에서 벗어났음을 뜻하지는 않습니다.</p><p>그들은 평화로운 삶에 다시 적응하려 애쓰며, 과거를 마주하고 신뢰를 쌓으며 안전감을 되찾는 법을 배우고 있습니다.</p><p class="summary-ptsd-emphasis"><strong>어떤 전쟁은 현실에서 끝나도, 기억 속에서는 계속됩니다.</strong></p></div><section class="summary-ptsd-chart" data-ptsd-chart="pie" aria-label="무력 분쟁을 경험한 성인 실향민의 PTSD 추정 유병률 31퍼센트"><p class="summary-idp-eyebrow">POST-TRAUMATIC STRESS DISORDER</p><strong class="summary-ptsd-total" data-ptsd-number="31">0%</strong><p>무력 분쟁을 경험한 성인 실향민의 PTSD 추정 유병률</p><div class="summary-ptsd-pie" role="img" aria-label="PTSD 추정 유병률 31퍼센트, 그 외 69퍼센트"><strong class="summary-ptsd-slice" data-ptsd-number="31">0%</strong><strong class="summary-ptsd-rest" data-ptsd-number="69">0%</strong></div><div class="summary-ptsd-legend"><p><span><i></i>PTSD 진단 기준에 해당하는 집단</span><strong data-ptsd-number="31">0%</strong></p><p><span><i class="summary-ptsd-muted"></i>PTSD 진단 기준에 해당하지 않는 집단</span><strong data-ptsd-number="69">0%</strong></p></div><p class="summary-note">자료: <a href="https://pubmed.ncbi.nlm.nih.gov/35487232/" target="_blank" rel="noopener noreferrer">Mental health of migrants with pre-migration exposure to armed conflict: a systematic review and meta-analysis (2022)</a></p></section><section class="summary-ptsd-chart" data-ptsd-chart="bars" aria-label="같은 연구의 정신건강 장애별 추정 유병률 비교"><h3>다른 정신건강 장애와의 비교</h3>${[['외상 후 스트레스 장애 (PTSD)',31],['주요우울장애 (Depression)',25],['범불안장애 (Anxiety)',14]].map(([label,value])=>`<div class="summary-ptsd-row" data-ptsd-value="${value}"><div class="summary-idp-label"><span>${label}</span><strong data-ptsd-number="${value}">0%</strong></div><div class="summary-idp-track"><span class="summary-ptsd-fill"></span></div></div>`).join('')}<p class="summary-note">자료: <a href="https://pubmed.ncbi.nlm.nih.gov/35487232/" target="_blank" rel="noopener noreferrer">동일한 2022년 체계적 문헌고찰 및 메타분석</a>. 여러 장애가 함께 나타날 수 있으므로 이 비율들은 서로 더하거나 하나의 원그래프로 합칠 수 없습니다.</p></section><div class="summary-reading summary-ptsd-closing"><p>무력 분쟁을 경험한 성인 실향민 100명 가운데 약 31명이 외상 후 스트레스 장애를 겪는 것으로 추정됩니다.</p><p>이 숫자 뒤에는 편히 잠들지 못하는 수많은 밤과 되풀이해 떠오르는 기억, 그리고 일상으로 돌아가기 위한 힘겨운 과정이 있습니다.</p><p>전쟁이 남기는 상처는 눈에 보이는 것만이 아닙니다. 기억 깊숙이 숨겨진 상처 역시 발견되고, 이해받고, 치유되어야 합니다.</p><p><strong>전쟁을 멈추는 것은 평화를 향한 첫걸음일 뿐입니다.</strong></p></div>`)}
      ${panel('choices','이름 너머의 육신',`<section class="summary-human-intro"><div class="summary-human-background" aria-hidden="true">그들 역시<br>이 세상 대부분의<br>우리와 같습니다</div><div class="summary-human-message"><p>사상자 수로 기록되기 전,</p><p>그들에게도 저마다의 이름과 삶, 꿈이 있었습니다.</p><p>그들도 한때 우리처럼 내일을 기다렸습니다.</p></div><p class="summary-human-english">THEY WERE JUST LIKE US.</p></section><div class="summary-original-choices"><div class="summary-profile-head"><p>서복이라는 이름 너머에서, 당신도 <strong>${data.rows.length}번의 갈림길</strong>을 지나왔습니다.</p><p class="summary-note">이 그림은 이번 이야기에서 드러난 선택의 경향을 기록합니다. 성격 검사나 옳고 그름의 점수는 아닙니다.</p></div><div class="summary-profile"><div><div class="summary-radar">${radar(data.scores)}</div><button class="story-option summary-download" type="button">선택의 그림 저장하기</button></div><div class="summary-profile-copy"><h3>이번 이야기의 선택</h3><div class="summary-bars"></div><p class="summary-note">공감: 타인의 처지를 살피는 방향 · 책임: 선택의 결과를 짊어지는 방향 · 행동: 위험 속에서 움직이는 방향 · 신중: 자신과 동료의 안전을 지키는 방향 · 신뢰: 타인의 말과 관계를 믿는 방향</p></div></div><div class="summary-trail"><h3>지나온 갈림길 돌아보기</h3><p class="summary-note">각 선택을 누르면 그 순간까지의 누적 그림을 볼 수 있습니다. 겪지 않은 선택은 계산하지 않습니다.</p><button class="story-option" type="button" data-step="all">전체 선택</button>${data.rows.map((r,i)=>`<button class="story-option summary-trail-step" type="button" data-step="${i}"><span>${String(i+1).padStart(2,'0')} · ${r.label}</span><strong>${r.text}</strong></button>`).join('')}${!data.rows.length?'<p>현재 미리보기에는 선택 기록이 없습니다. 이야기의 한 갈래를 마치면 실제 기록이 표시됩니다.</p>':''}<p class="summary-note">각 방향은 완료한 선택의 서사 가중치(1–5)의 평균을 100 기준으로 환산한 값으로, 이번 이야기를 돌아보기 위한 것입니다.</p></div></div>`)}
      </main></div>`;
    function updateChart(step) {
      const values=step==='all'?data.scores:data.frames[Number(step)]?.scores||data.scores;
      scene.querySelector('.summary-radar').innerHTML=radar(values);
      scene.querySelector('.summary-bars').innerHTML=axes.map((a,i)=>`<div><span>${a}</span><span>${data.rows.length?values[i]:'—'}</span><b style="--score:${values[i]}%"></b></div>`).join('');
      scene.querySelectorAll('[data-step]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.step===String(step))));
      scene.querySelector('.summary-profile-copy h3').textContent=step==='all'?'이번 이야기의 선택':`${Number(step)+1}번째 갈림길까지`;
    }
    let waitingObserver=null, waitingFrame=0;
    function animateWaitingChart(open) {
      waitingObserver?.disconnect(); cancelAnimationFrame(waitingFrame);
      const chart=scene.querySelector('.summary-idp-chart');
      chart.classList.remove('is-visible');
      const rows=[...chart.querySelectorAll('.summary-idp-row')];
      const total=chart.querySelector('[data-idp-total]');
      total.textContent='0';
      rows.forEach(row=>{row.querySelector('.summary-idp-fill').style.width='0%';row.querySelector('[data-idp-value]').textContent='0만 명';});
      if(!open)return;
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      const start=()=>{
        chart.classList.add('is-visible');
        let startTime=null;
        const ease=t=>1-Math.pow(1-Math.max(0,Math.min(1,t)),3);
        function frame(now){
          if(!scene.isConnected||scene.querySelector('#summary-waiting').hidden)return;
          if(startTime===null)startTime=now;
          const elapsed=now-startTime;
          total.textContent=Math.round(68700000*ease(reduced?1:(elapsed-350)/2600)/10000)*10000;
          total.textContent=Number(total.textContent).toLocaleString('en-US');
          rows.forEach((row,i)=>{
            const value=Number(row.dataset.value),progress=ease(reduced?1:(elapsed-450-i*180)/2600);
            row.querySelector('.summary-idp-fill').style.width=`${value/910*100*progress}%`;
            row.querySelector('[data-idp-value]').textContent=`${Math.round(value*progress).toLocaleString('ko-KR')}만 명`;
          });
          if(!reduced&&elapsed<3800)waitingFrame=requestAnimationFrame(frame);
        }
        waitingFrame=requestAnimationFrame(frame);
      };
      waitingObserver=new IntersectionObserver(entries=>{
        if(entries.some(entry=>entry.isIntersecting)){waitingObserver.disconnect();start();}
      },{root:scene,threshold:.1});
      waitingObserver.observe(chart);
    }
    let ptsdObserver=null, ptsdFrames=[], ptsdRun=0;
    function animatePtsdCharts(open){
      ptsdObserver?.disconnect();ptsdFrames.forEach(cancelAnimationFrame);ptsdFrames=[];
      const run=++ptsdRun,charts=[...scene.querySelectorAll('[data-ptsd-chart]')];
      const closing=scene.querySelector('.summary-ptsd-closing');closing.classList.remove('is-visible');
      charts.forEach(chart=>{
        chart.classList.remove('is-visible');chart.querySelectorAll('[data-ptsd-number]').forEach(el=>el.textContent='0%');
        chart.querySelector('.summary-ptsd-pie')?.style.setProperty('--ptsd-angle','0deg');
        chart.querySelectorAll('.summary-ptsd-fill').forEach(el=>el.style.width='0%');
      });
      if(!open)return;
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,completed=new Set(),started=new Set();
      function start(chart){
        if(started.has(chart))return;started.add(chart);
        chart.classList.add('is-visible');let startTime=null;
        function frame(now){
          if(run!==ptsdRun||!scene.isConnected||scene.querySelector('#summary-memory').hidden)return;
          if(startTime===null)startTime=now;
          const progress=reduced?1:Math.max(0,Math.min(1,(now-startTime-300)/2800));
          const eased=1-Math.pow(1-progress,3);
          chart.querySelectorAll('[data-ptsd-number]').forEach(el=>el.textContent=`${Math.round(Number(el.dataset.ptsdNumber)*eased)}%`);
          chart.querySelector('.summary-ptsd-pie')?.style.setProperty('--ptsd-angle',`${31*3.6*eased}deg`);
          chart.querySelectorAll('[data-ptsd-value]').forEach(row=>row.querySelector('.summary-ptsd-fill').style.width=`${Number(row.dataset.ptsdValue)*eased}%`);
          if(progress<1)ptsdFrames.push(requestAnimationFrame(frame));
          else{completed.add(chart);if(completed.size===charts.length)closing.classList.add('is-visible');}
        }
        ptsdFrames.push(requestAnimationFrame(frame));
      }
      ptsdObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
        if(entry.isIntersecting){ptsdObserver.unobserve(entry.target);if(entry.target.dataset.ptsdChart==='bars')start(charts[0]);start(entry.target);}
      }),{root:scene,threshold:.15});
      charts.forEach(chart=>ptsdObserver.observe(chart));
    }
    scene.querySelectorAll('.summary-toggle').forEach(b=>b.addEventListener('click',()=>{
      const open=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(open));
      scene.querySelector('#summary-'+b.dataset.panel).hidden=!open;
      if(b.dataset.panel==='waiting')animateWaitingChart(open);
      if(b.dataset.panel==='memory')animatePtsdCharts(open);
    }));
    scene.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>updateChart(b.dataset.step)));
    scene.querySelector('.summary-download').addEventListener('click',()=>{
      const blob=new Blob([scene.querySelector('.summary-radar').innerHTML],{type:'image/svg+xml;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`loong-restaurant-choices-${ending}.svg`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    });
    document.body.append(scene);scene.focus({preventScroll:true});if(previous)previous.remove();
    document.querySelectorAll('.prison-mouth-choice-white,.prison-mouth-choice-blue,.prison-self-escape-e-blue,.prison-reunion-d-ending').forEach(el=>el.remove());
    updateChart('all');
    const anim=scene.animate([{opacity:0},{opacity:1}],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:800,fill:'forwards'});await anim.finished;scene.style.opacity='1';anim.cancel();return true;
  };
})();
