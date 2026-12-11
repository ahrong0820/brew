import type { Recipe, Step, Source } from "../../features/recipes/recipe.ts";
import { neo, fourServing, clever, switchHot, switchIce } from "./draftFixtures.ts";

// Audit-stage catalog, NOT a production release. Unresolved source details stay draft.
const checkedOn = "2026-12-11";
const evidence = (url: string,label: string, status: Source["status"]="partial",location?: string): Source =>
  ({url,label,status,checkedOn,...(location?{location}:{})});
const unreviewed = (url:string,label:string): Source => ({url,label,status:"unreviewed"});
const scalable = {type:"scalable",min:8,max:40} as const;
const revision = "audit-2026-12-11";
const step = (id:string,label:string,start:number,end:number,actions:Step["actions"],cue:string,waterDelta?:number):Step =>
  ({id,label,start,end,actions,cue,...(waterDelta===undefined?{}:{waterDelta})});
const pours = (starts:number[],amounts:number[],end:number):Step[] =>
  starts.map((start,i)=>step("p"+(i+1),i===0?"뜸들이기":(i+1)+"차 푸어",start,starts[i+1]??end,["pour"],i===0?"전체를 고르게 적시기":i===starts.length-1?"푸어 후 배수 확인":"다음 목표량까지 붓기",amounts[i]));
const bypassStep=(at:number,amount:NonNullable<Recipe["water"]["bypass"]>):Step =>
  ({...step("bypass","HOT 후가수",at,at,["bypass"],"실제 추출 완료 후 농도 조절"),bypass:amount,trigger:"after-extraction"});
const neoSource=evidence("https://www.youtube.com/watch?v=k0nsShguOsU","테츠 공식 영상 검색 설명: C40 40–45클릭, 10회 푸어");
const neoDetail=evidence("https://pourist.app/en/recipes/tetsu-kasuya-neo-brew","2차 레시피 전사: 20g/300g, 95–96℃, 10회, 3:30","partial","parameters and steps 1–10");
const neoRoast=evidence("https://www.reddit.com/r/pourover/comments/1tr6gv6/the_neo_brew_multiplepour_recipe_by_tetsu_kasuya/","공식 설명 재인용 게시물: 약배전 권장","partial");
const auditedNeo:Recipe={...neo,revision,sources:[neoSource,neoDetail,neoRoast],notes:[...neo.notes,"공식 설명을 재인용한 자료에서 약배전 권장이 확인되나 직접 원문 확보 전 추천 배전도 필드는 보류. 개인 K-Ultra 8.5 사용 사례는 별도 개인 설정으로 관리."]};

const kasuya46:Recipe={
  id:"tetsu-46",name:"테츠 카스야 4:6 기본형",barista:"테츠 카스야",brewer:"v60",style:"hot",revision,review:"draft",
  dose:20,dosePolicy:scalable,water:{brew:300},temperature:{display:"92℃",status:"unreviewed"},
  grind:{original:"굵은 분쇄 (4:6 원리)",references:{}},timing:{targetSeconds:210},
  steps:pours([0,45,90,135,180],[60,60,60,60,60],210),
  notes:["균형형 변형(60g×5)으로 기존 ID 보존. 2016 대회 시연은 첫 두 푸어가 50g/70g이며 이 기본형과 동일하지 않음. 다음 푸어는 충분히 배수된 상태에서 시작."],
  sources:[unreviewed("https://www.youtube.com/watch?v=lJNPp-onikk","기존 등록 공식 해설"),evidence("https://jp.kurasu.kyoto/en/blogs/kurasu-journal/2016-world-brewers-cup-champion-tetsu-kasuya","2016 대회 발표 전사: 20g/300g/92℃ 및 4:6 원리","partial","대회 발표와 마지막 추출 요약"),evidence("https://www.timer.coffee/recipes/v60/tetsu-kasuya-4-6-method/","균형형 60g×5 2차 자료")]
};
const anstar:Recipe={
  id:"anstar-6888",name:"안스타 6888",barista:"안스타",brewer:"v60",style:"hot",groupId:"anstar-6888",revision,review:"draft",
  dose:20,dosePolicy:scalable,water:{brew:300},temperature:{display:"92℃ (영상 전사 기준)",status:"unreviewed"},
  grind:{original:"1000~1100μm (영상 전사 기준)",references:{e80:{value:{min:33,max:37},basis:"usage",calibration:"후기 작성자의 E80; 버전·영점 불명",sources:[evidence("https://tankbuss.com/%ED%99%80%EC%B8%A0%ED%81%B4%EB%A1%9C%EC%B8%A0-e80-%EB%B6%84%EC%87%84%EB%8F%84-%EC%A4%91%EC%95%BD%EB%B0%B0%EC%A0%84-%EC%A4%91%EB%B0%B0%EC%A0%84/","6888 실제 추출 후기 (2026-02-19)","partial")],note:"중약배전 33, 중배전 35–37 사용 사례. 약 2:20–2:30 배수. 공식 입도 기준과 독립된 단일 기기 후기이며 E80 버전별 편차 주의."}}},timing:{targetSeconds:150,range:{min:130,max:160}},
  steps:pours([0,30,60,90],[60,80,80,80],150),
  notes:["기존 93℃ 앱 시작값을 전사상 92℃로 변경. 전사는 마지막 푸어를 60g이라고도 적으나 누적 220→300g과 6888 표기상 80g. 원본 영상 확인 필요. 찬물 린싱, 교반/스월링 없이 배수 확인."],
  sources:[unreviewed("https://www.youtube.com/watch?v=uZs78TPm7ws","안스타 공식 2·4인분 영상"),evidence("https://lilys.ai/ko/notes/736817","영상 전사 검색 결과: 92℃, 1000–1100μm, 시간","partial","1.2 2인분 상세"),evidence("https://ohou.se/productions/3433921/used_card?selected_id=1006469535","사용자 추출기록: 60–80–80–80g, 92℃")]
};
const ver2:Recipe={
  id:"jis-ver2-hot",name:"정인성 국룰 Ver 2.0 HOT",barista:"정인성",brewer:"v60",style:"hot",revision,review:"draft",
  dose:18,dosePolicy:scalable,water:{brew:220,bypass:{min:60,max:80}},temperature:{display:"90℃ 이상",status:"unreviewed"},
  grind:{original:"950~1050μm (기존 등록값)",references:{}},timing:{targetSeconds:170,range:{min:150,max:170}},
  steps:[...pours([0,40,70,100],[40,60,60,60],170),bypassStep(170,{min:60,max:80})],
  notes:["원본 영상 제목과 업데이트 취지는 확인. 원두량·물량·온도·배전도는 원문 직접 대조 필요."],
  sources:[unreviewed("https://www.youtube.com/watch?v=i7Q-pvahrXw","정인성 공식 Ver 2.0"),evidence("https://gall.dcinside.com/mgallery/board/view/?id=coffee&no=482301","공식 링크와 제목을 재인용한 게시물")]
};
const jis484:Recipe={
  id:"jis-484-15g-2026",name:"정인성 484 15g (2026)",barista:"정인성",brewer:"v60",style:"hot",revision,review:"draft",
  dose:15,dosePolicy:scalable,water:{brew:120,bypass:100},temperature:{display:"공식 온도 미확인",status:"unknown"},
  grind:{original:"공식 분쇄도 미확인",references:{}},timing:{targetSeconds:150,note:"기존 앱 170초에는 후가수 20초 포함; 추출 목표와 분리한 임시값"},
  steps:[...pours([0,40,70],[30,60,30],150),bypassStep(150,100)],
  notes:["기존 앱 30–60–30g은 원본 확인 전 임시 이관값. 영상 설명 재인용의 15g·484·후가수100g만 확인. 기존 92℃ 앱 시작값은 공식값이 아니므로 표시하지 않음. 드리퍼는 영상 설명상 스테드패스트로 언급되어 V60 분류도 재검토 대상."],
  sources:[unreviewed("https://www.youtube.com/watch?v=Q3CbFCF5CD4","정인성 공식 15g 484 업데이트"),evidence("https://gall.dcinside.com/mgallery/board/view/?id=coffee&no=524872","영상 설명 재인용: 15g, 484, HOT 후가수100g"),evidence("https://gall.dcinside.com/mgallery/board/view/?id=coffee&no=712535","사용 도구·영상 링크 재인용")]
};
const yongSource=evidence("https://www.youtube.com/watch?v=u7X9Okb3F4s","용챔 공식 라이트로스트 15g NEW HOT (Hario Alpha)","confirmed","검색 결과의 영상 제목·설명");
const yongSecondary=evidence("https://goutte.me/recipes/15g-new-ver-hario-alpha-zs3vra","영상 기반 2차 자료: 230g 추출, 선택 가수10g, C40 23클릭, Encore 환산18–20","partial","추출 과정 및 그라인더 환산");
const yongLight:Recipe={
  id:"yong-light",name:"용챔 라이트로스트 15g",barista:"용챔",brewer:"other",style:"hot",tags:["Hario Alpha"],revision,review:"draft",
  dose:15,dosePolicy:scalable,water:{brew:230,bypass:{min:0,max:10}},temperature:{display:"92℃ (2차 자료 기준)",status:"unreviewed"},
  grind:{original:"C40 23클릭 (2차 자료 기준)",references:{
    encore:{value:{min:18,max:20},basis:"conversion",calibration:"기본형 Encore; 출고 영점 가정",sources:[yongSecondary],note:"타 서비스 환산값, 실측·바리스타 직접 권장 아님. 임시 시작 범위."}
  }},recommendedRoast:{display:"약배전",source:yongSource},
  timing:{targetSeconds:180,range:{min:150,max:180}},
  steps:[
    step("bloom","뜸들이기",0,40,["pour"],"중앙부터 충분히 적시기",40),
    step("p2","1차 푸어링",40,75,["pour"],"굵고 빠르게",70),
    step("p3","2차 푸어링",75,105,["pour"],"굵은 물줄기로 빠르게",80),
    step("p4","3차 푸어링",105,180,["pour"],"가느다란 물줄기로 마무리하고 배수 확인",40),
    bypassStep(180,{min:0,max:10})
  ],notes:["Hario Alpha 기준. 2차 자료의 K-Ultra 환산값은 영점 기준 불명이라 등록하지 않음. 선택 가수·온도·분쇄도는 직접 영상 재확인 필요."],
  sources:[yongSource,yongSecondary]
};
const devil:Recipe={
  id:"switch-devil",name:"테츠 카스야 악마의 레시피",barista:"테츠 카스야",brewer:"switch",style:"hot",revision,review:"draft",
  dose:20,dosePolicy:scalable,water:{brew:280},temperature:{display:"초반 약 90℃ → 후반 약 70℃",status:"unreviewed"},
  grind:{original:"일반 푸어오버보다 약간 가늘게 (2차 자료)",references:{}},timing:{targetSeconds:180},
  steps:[
    step("p1","첫 여과",0,30,["open","pour"],"밸브를 열고 약 90℃ 물로 붓기",60),
    step("p2","두 번째 여과",30,75,["pour"],"같은 온도의 물로 붓기",60),
    step("p3","침지",75,105,["close","pour"],"밸브를 닫고 약 70℃ 물로 붓기",160),
    step("drain","배수",105,180,["open","wait"],"밸브를 열어 배수 확인")
  ],notes:["2023~2024 기존 280g 버전. 2025 뉴 하이브리드 300g 버전과 분리. 원본 영상 링크·정확한 온도 범위 확인 필요."],
  sources:[evidence("https://outpostcoffee.com/blogs/brew-at-home/tetsu-kasuyas-hario-switch-recipe-for-perfect-coffee","로스터리 설명: 60–60–160g, 1:15 닫기, 1:45 열기")]
};
const hoffmann:Recipe={
  id:"hoffmann-clever-water-first",name:"제임스 호프만 클레버 1:16.7",barista:"제임스 호프만",brewer:"clever",style:"hot",revision,review:"draft",
  dose:15,dosePolicy:scalable,water:{brew:250},temperature:{display:"끓인 직후 (기존 등록값)",status:"unreviewed"},
  grind:{original:"중간-고운 분쇄 (2컵 V60에 가까운 정도)",references:{}},timing:{targetSeconds:210},
  steps:[
    step("water","물 먼저",0,10,["pour"],"린싱한 클레버에 물 먼저 붓기",250),
    step("coffee","커피 투입·교반",10,20,["add-coffee","stir"],"원두를 넣고 마른 덩어리가 없도록 젓기"),
    step("steep","침출",20,120,["wait"],"뚜껑 없이 침출"),
    step("crust","크러스트 깨기",120,150,["stir","wait"],"가볍게 젓거나 흔들고 가라앉히기"),
    step("drain","드로다운",150,210,["open","wait"],"서버에 올려 배출 시작")
  ],notes:["기존 검증 작업의 2:00 크러스트/2:30 배수/약 1분 배수 유지. 2차 자료에 18g/300g 및 2:20 크러스트 등 차이가 있어 원본 재대조 필요."],
  sources:[unreviewed("https://www.youtube.com/watch?v=RpOdennxP24","호프만 원본 영상"),evidence("https://www.timer.coffee/recipes/clever-dripper/james-hoffmann-ultimate-clever-dripper-recipe/","2차 자료: 15g/250g, 2:30 배수"),evidence("https://unpacking.coffee/recipes/58-james-hoffmanns-ultimate-clever-dripper-technique","2차 자료: 2:00 크러스트, 2:30 배수; 18g/300g 변형")]
};
const auditedFour:Recipe={...fourServing,revision,notes:[...fourServing.notes,"이번 영상 원문 접근 제한으로 기존 50g 고정 조건 및 후가수 범위 유지." ]};
const auditedClever:Recipe={...clever,revision,notes:[...clever.notes,"이번 원문 접근 제한으로 공식 분쇄도와 추천 배전도 미확인."]};
const auditedSwitchHot:Recipe={...switchHot,revision,sources:[...switchHot.sources,evidence("https://gall.dcinside.com/mgallery/board/view/?id=coffee&no=515423","실제 비교 후기: 92℃, 30–30–110–60g, 밸브 시점 일치")],notes:[...switchHot.notes,"HOT 타임라인 사용 사례 교차 확인."]};
const auditedSwitchIce:Recipe={...switchIce,revision,sources:[...switchIce.sources,evidence("https://gall.dcinside.com/mgallery/board/view/?id=coffee&no=519464","원본 영상 설명 일부 재인용: 분쇄도는 V60 리버스 기준")],notes:[...switchIce.notes,"ICE 제공용 얼음량과 정확한 직접 분쇄도 미확인."]};
export const auditCatalog:readonly Recipe[]=[kasuya46,auditedNeo,anstar,ver2,auditedFour,jis484,yongLight,auditedSwitchHot,auditedSwitchIce,devil,hoffmann,auditedClever];
