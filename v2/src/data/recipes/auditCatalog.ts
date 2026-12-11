import type { Recipe, Step, Source } from "../../features/recipes/recipe.ts";
import { neo, fourServing, clever, switchHot, switchIce } from "./draftFixtures.ts";

// Audit-stage catalog, NOT a production release. Unresolved source details stay draft.
const checkedOn = "2026-12-11";
const evidence = (url: string,label: string, status: Source["status"]="partial",location?: string): Source =>
  ({url,label,status,checkedOn,...(location?{location}:{})});
const unreviewed = (url:string,label:string): Source => ({url,label,status:"unreviewed"});
const scalable = {type:"scalable",min:8,max:40} as const;
const revision = "audit-2026-12-11.4";
const jis484Official=evidence("https://www.youtube.com/watch?v=Q3CbFCF5CD4","정인성 공식 2026-02-14 484 개정판 설명란","confirmed","15g, Steadfast, 약배전~강배전, HOT 가수100g, ICE 얼음100g; 03:12 설명, 05:35 추출 영상");
const jis484Short=evidence("https://www.youtube.com/watch?v=ax1Pq4TpIdU","동일 채널 2026-02-21 저도징 484 개정판 설명란","confirmed","개정판 소개만 확인; 수치 미명시");
const jisFourOfficial=evidence("https://www.youtube.com/watch?v=Ymr2yWNomqY","정인성 공식 V60 4인분 영상 설명란","confirmed","50g/550g, 90℃ 이상, 1009.95μm, 200/200/150g, 1분±10초, HOT 300±50g");
const jisCleverOfficial=evidence("https://www.youtube.com/watch?v=JWHanqQ5MsQ","정인성 공식 2023-09-07 클레버 개정판 설명란","confirmed","20g/220g, 40+180g, 0:30/1:00/2:30, 3:20–3:40, HOT 80–100g, ICE100g, 1–4인분");
const kasuyaOfficialJA=evidence("https://philocoffea.com/pages/how-to-brew","PHILOCOFFEA 공식 일본어 4:6 기본형","confirmed","4:6 メソッドの詳細・ベーシックな淹れ方・抽出モデル");
const kasuyaOfficialEN=evidence("https://en.philocoffea.com/en-th/blogs/blog/coffee-brewing-method","PHILOCOFFEA 공식 영문 가이드, 2022-03-07","confirmed","The Water; Timing Each Pour");
const measuredSource=evidence("https://github.com/daniilr/grinder-converter/tree/f49effab558397126370b66afc8f191436bde897/src/grinders","공개 4구간 체분포 데이터; C40·Encore 실측 행 비교", "partial","comandante-c40.ts, baratza-encore.ts; normalized Bray–Curtis distance");
const alphaDirect=evidence("https://www.youtube.com/watch?v=u7X9Okb3F4s","용챔 공식 영상 설명란: 온도·권장 배전도·분쇄도·물량·시간","confirmed","추출 레시피 및 분쇄도 가이드");
const hoffmannTranscript=evidence("https://lilys.ai/en/notes/670082","호프만 원본 발화 전사: 15g/250g, 끓인 직후, 2:00/2:30/약 1분 배수","confirmed","01:38, 03:55–05:44; 영상 직접 재생은 접근 제한");
const step = (id:string,label:string,start:number,end:number,actions:Step["actions"],cue:string,waterDelta?:number):Step =>
  ({id,label,start,end,actions,cue,...(waterDelta===undefined?{}:{waterDelta})});
const pours = (starts:number[],amounts:number[],end:number):Step[] =>
  starts.map((start,i)=>step("p"+(i+1),i===0?"뜸들이기":(i+1)+"차 푸어",start,starts[i+1]??end,["pour"],i===0?"전체를 고르게 적시기":i===starts.length-1?"푸어 후 배수 확인":"다음 목표량까지 붓기",amounts[i]));
const bypassStep=(at:number,amount:NonNullable<Recipe["water"]["bypass"]>):Step =>
  ({...step("bypass","HOT 후가수",at,at,["bypass"],"실제 추출 완료 후 농도 조절"),bypass:amount,trigger:"after-extraction"});
const neoSource=evidence("https://www.youtube.com/watch?v=k0nsShguOsU","테츠 공식 영상 검색 설명: C40 40–45클릭, 10회 푸어");
const neoDetail=evidence("https://pourist.app/en/recipes/tetsu-kasuya-neo-brew","2차 레시피 전사: 20g/300g, 95–96℃, 10회, 3:30","partial","parameters and steps 1–10");
const neoRoast=evidence("https://yutura.net/channel/110487/video/k0nsShguOsU/","2026-05-25 공식 영상 설명란 보존본: 20g/300g·95~96℃·C40 40~45·약배전 권장·NEO/V60","confirmed","動画概要 [PARAMETERS] [THE BREW / TIMELINE]");
const auditedNeo:Recipe={...neo,revision,temperature:{display:"95~96℃",status:"verified"},recommendedRoast:{display:"약배전",source:neoRoast},sources:[neoSource,neoDetail,neoRoast,evidence("https://www.recipio.kr/recipes/gBM6Okve","영상 기반 2차 자료: 30초 뜸, 15초 간격 푸어, 약 3:30 종료","partial","Step 3–4")],notes:[...neo.notes,"공식 설명란 보존본에서 약배전 권장과 기본 파라미터 확인. 30초 뜸·3:30 종료는 2차 영상 요약에 근거하여 부분 확인 상태. 개인 K-Ultra 8.5는 별도 개인 설정."]};

const kasuya46:Recipe={
  id:"tetsu-46",name:"테츠 카스야 4:6 기본형",barista:"테츠 카스야",brewer:"v60",style:"hot",revision,review:"confirmed",
  dose:20,dosePolicy:scalable,water:{brew:300},temperature:{display:"약배전 약 93℃ / 중배전 약 88℃ / 강배전 약 83℃",status:"verified"},
  grind:{original:"중굵은~굵은 분쇄 (공식 가이드)",references:{encore:{value:{min:20,max:24},basis:"usage",calibration:"기본형 Encore 사용 후기; 내부 보정 미확인",sources:[evidence("https://www.reddit.com/r/Coffee/comments/igzw58","4:6 Encore 20 및 24 이상 사용 사례; 60g×5 제안","partial","2020-08-28 댓글")],note:"20 사용자는 50/70 변형, 24 사용자는 약배전 4:6. 균형형에서 검증된 동일 조건 범위는 아니며 시작 탐색용."}}},timing:{targetSeconds:210},
  steps:pours([0,45,90,130,160],[60,60,60,60,60],210),
  notes:["공식 일본어 기본형(60g×5, 2:10/2:40) 채택. 영문 2022 가이드는 2:15/2:45로 안내하며 온도는 해당 공식 영문 가이드에서 인용. 2016 대회 시연의 50g/70g과 별개. 물이 거의 빠졌을 때 다음 푸어. 강배전에서는 후반 60%를 2회로 나누는 변형도 공식 안내하나 이 레시피는 5푸어 기본형."],
  sources:[kasuyaOfficialJA,kasuyaOfficialEN,unreviewed("https://www.youtube.com/watch?v=lJNPp-onikk","기존 등록 공식 해설"),evidence("https://jp.kurasu.kyoto/en/blogs/kurasu-journal/2016-world-brewers-cup-champion-tetsu-kasuya","2016 대회 발표 전사: 20g/300g/92℃ 및 4:6 원리","partial","대회 발표와 마지막 추출 요약"),evidence("https://www.timer.coffee/recipes/v60/tetsu-kasuya-4-6-method/","균형형 60g×5 2차 자료")]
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
  notes:["Coffimer의 18g 개정판 및 양지원 바리스타의 2026-06-01 재전사에서 18g/220g·90℃ 이상·40/60/60/60g·0:40/1:10/1:40·2:30–2:50·가수60–80g 일치. 재전사의 약배전 권장과 다른 커뮤니티의 전 배전도 가능 주장은 상충하므로 공식 설명/발화 직접 확인 전 배전도 미등록. 950–1050μm 기존 수치 역시 직접 확인 필요."],
  sources:[unreviewed("https://www.youtube.com/watch?v=i7Q-pvahrXw","정인성 공식 Ver 2.0"),evidence("https://gall.dcinside.com/mgallery/board/view/?id=coffee&no=482301","공식 링크와 제목을 재인용한 게시물"),evidence("https://www.coffimer.com/","18g HOT 개정판 요약"),evidence("https://allsnsrank.com/youtube/video/4LVBUmpNbB8","양지원 바리스타 영상 설명: HOT 타임라인·온도·가수 교차확인","partial","2026-06-01 영상 설명; 정인성의 직접 발화가 아님"),evidence("https://community.unspecialty.com/recipe/c/8830953f-6ec2-47f0-bac1-ffe4c8923f9c","이전 4666 원본(20g, 30초 간격)과의 버전 구별","partial")]
};
const jis484:Recipe={
  id:"jis-484-15g-2026",name:"정인성 484 15g (2026)",barista:"정인성",brewer:"other",tags:["Steadfast"],style:"hot",revision,review:"draft",
  dose:15,dosePolicy:scalable,water:{brew:160,bypass:100},temperature:{display:"공식 온도 미확인",status:"unknown"},
  grind:{original:"공식 분쇄도 미확인",references:{}},recommendedRoast:{display:"약배전~강배전",source:jis484Official},timing:{targetSeconds:170,note:"2/21 영상 기반 구뜨 전사의 추출 목표; 2/14 원본 화면 확인 전 임시값"},
  steps:[...pours([0,60,120],[40,80,40],170),bypassStep(170,100)],
  notes:["공식 2/14 설명란: 15g에서도 기존 484 유지, Steadfast 사용, 약배전~강배전, HOT 가수100g, ICE 서버 얼음100g. 다른 도구는 분쇄도 소폭 조절 가능. 같은 채널의 2/21 개정판 소개 영상과 연결된 구뜨 전사에서 40–80–40g·0:00/1:00/2:00·2:50 추출·96℃·C40 25클릭을 제시하나 드리퍼 표기가 Melitta라 공식 설명과 다름. 이전 30–60–30g보다 근거가 있는 40–80–40g을 계산 테스트용 후보로 교체했으며, 직접 영상 확인 전 정식 공개 금지. 온도 및 분쇄도는 미확인 유지. 2021 공식 2인분 영상에서도 원형 40–80–40g 명칭 확인."],
  sources:[jis484Official,jis484Short,evidence("https://www.youtube.com/watch?v=OzSZU_psTxY","2021-02-07 공식 2인분 243 설명란에서 원형 40–80–40g 언급","confirmed","원형 명칭 확인용; 2026 15g 수치의 직접 근거 아님"),evidence("https://gall.dcinside.com/mgallery/board/view/?id=coffee&no=524872","영상 설명 재인용: 15g, 484, HOT 후가수100g"),evidence("https://gall.dcinside.com/mgallery/board/view/?id=coffee&no=712535","사용 도구·영상 링크 재인용"),evidence("https://goutte.me/recipes/484-15g-yuoloe","2차 전사: 40–80–40g, 96℃, 추출 2:50; 기존 수치와 충돌","partial","원본 확인 필요")]
};
const yongSource=alphaDirect;
const yongSecondary=evidence("https://goutte.me/recipes/15g-new-ver-hario-alpha-zs3vra","영상 기반 2차 자료: 230g 추출, 선택 가수10g, C40 23클릭, Encore 환산18–20","partial","추출 과정 및 그라인더 환산");
const yongLight:Recipe={
  id:"yong-light",name:"용챔 라이트로스트 15g",barista:"용챔",brewer:"other",style:"hot",tags:["Hario Alpha"],revision,review:"draft",
  dose:15,dosePolicy:scalable,water:{brew:230,bypass:10},temperature:{display:"92~93℃",status:"verified"},
  grind:{original:"EK43 11~11.5 / C40 MK3 25·MK4 23~24클릭 / K-Ultra 6.5~7 (바리스타 직접 제시, 영점 미명시)",references:{
    encore:{value:{min:14,max:16},basis:"conversion",calibration:"공개 체분포 측정 Encore 개체; 내부 보정 미확인",sources:[alphaDirect,measuredSource,yongSecondary],note:"C40 실측 23·25클릭(24의 양옆)을 Encore 실측과 비교: 최근접 14·16. 기존 권장범위 기반 Goutte 18~20과 불일치하여 체분포 출발점을 우선함. 실제 배수로 조정."}
  }},recommendedRoast:{display:"약배전",source:yongSource},
  timing:{targetSeconds:180,range:{min:150,max:180}},
  steps:[
    step("bloom","뜸들이기",0,40,["pour"],"중앙부터 충분히 적시기",40),
    step("p2","1차 푸어링",40,75,["pour"],"굵고 빠르게",70),
    step("p3","2차 푸어링",75,105,["pour"],"굵은 물줄기로 빠르게",80),
    step("p4","3차 푸어링",105,180,["pour"],"가느다란 물줄기로 마무리하고 배수 확인",40),
    bypassStep(180,10)
  ],notes:["Hario Alpha 기준. 공식 설명란의 K-Ultra 6.5~7은 영점 미명시로 사용자 비접촉 영점 값과 분리. 후가수 10g은 기본량이며 취향에 따라 더하거나 덜어도 됨. 뜸 40초(35초까지 조정 가능). 다른 드리퍼에는 더 굵게 시작할 수 있음. 영상의 커피에는 비교적 고운 분쇄 사용."],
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
  ],notes:["2023~2024 기존 280g 버전. 2025 공식 설명란에서 투과→침지의 구형과 침지→투과→침지의 개정판이 구별됨. 2025 뉴 하이브리드 300g 버전과 분리. 원본 영상 링크 확보. 2차 자료에는 93℃→75℃도 있어 정확한 온도 범위 확인 필요."],
  sources:[unreviewed("https://www.youtube.com/watch?v=gC8K40kZ_6E","테츠 원본 영상 (Goutte 링크 확인)"),evidence("https://yutura.net/channel/110487/video/4FeUp_zNiiY/","2025-01-11 개정판 공식 영상 설명란 보존본: 구형·개정판 순서 차이","confirmed","動画概要; 구형의 온도와 타임라인 자체는 미확인"),evidence("https://outpostcoffee.com/blogs/brew-at-home/tetsu-kasuyas-hario-switch-recipe-for-perfect-coffee","로스터리 설명: 60–60–160g, 1:15 닫기, 1:45 열기"),evidence("https://goutte.me/recipes/bb8ftlgkduokbxzabe54","2차 자료: 93→75℃, C40 20클릭; 기존 온도와 충돌")]
};
const hoffmann:Recipe={
  id:"hoffmann-clever-water-first",name:"제임스 호프만 클레버 1:16.7",barista:"제임스 호프만",brewer:"clever",style:"hot",revision,review:"draft",
  dose:15,dosePolicy:scalable,water:{brew:250},temperature:{display:"끓인 직후",status:"verified"},
  grind:{original:"중간-고운 분쇄 (2컵 V60에 가까운 정도)",references:{encore:{value:{min:15,max:18},basis:"conversion",calibration:"기본형 Encore 추정 범위; 개체별 보정 차이",sources:[evidence("https://cherrybookcoffee.com/brew/methods/hoffmann-clever","독립 레시피 참고 사이트의 Encore 시작 범위 (실측 아님)"),evidence("https://www.reddit.com/r/Coffee/comments/mu0nlc","15 부근 사용 후기; 맛이 약하다는 사례")],note:"외부 시작 범위일 뿐 공식값이나 성공 실측 아님. 15 사용 후기는 만족한 결과가 아니므로 배수 및 맛 기준으로 조정."}}},timing:{targetSeconds:210,range:{min:195,max:225}},
  steps:[
    step("water","물 먼저",0,10,["pour"],"린싱한 클레버에 물 먼저 붓기",250),
    step("coffee","커피 투입·교반",10,20,["add-coffee","stir"],"원두를 넣고 마른 덩어리가 없도록 젓기"),
    step("steep","침출",20,120,["wait"],"뚜껑 없이 침출"),
    step("crust","크러스트 깨기",120,150,["stir","wait"],"가볍게 젓거나 흔들고 가라앉히기"),
    step("drain","드로다운",150,210,["open","wait"],"서버에 올려 배출 시작")
  ],notes:["발화 전사 03:55~05:44로 물 먼저·뚜껑 없이·2:00 크러스트·30초 대기·45~75초 배수를 재확인. 처음 10/20초 경계는 UI 안내용 분할이며 바리스타 공식 고정 시점은 아님."],
  sources:[unreviewed("https://www.youtube.com/watch?v=RpOdennxP24","호프만 원본 영상"),hoffmannTranscript,evidence("https://www.timer.coffee/recipes/clever-dripper/james-hoffmann-ultimate-clever-dripper-recipe/","2차 자료: 15g/250g, 2:30 배수"),evidence("https://unpacking.coffee/recipes/58-james-hoffmanns-ultimate-clever-dripper-technique","2차 자료: 2:00 크러스트, 2:30 배수; 18g/300g 변형")]
};
const auditedFour:Recipe={...fourServing,revision,review:"confirmed",temperature:{display:"90℃ 이상",status:"verified"},sources:[jisFourOfficial,evidence("https://goutte.me/recipes/v60-4-hot-opvam4","50g/550g·200/200/150g·후가수300g 교차확인")],notes:[...fourServing.notes,"공식 설명란 확인. 실제 물량 기준 추출비 1:11(50g/550g), 3분은 표면 물이 사라지고 서버로 방울이 떨어지는 상태 관찰 시점. 추출 완료 후 300±50g 후가수. 목표 TDS 1.10~1.30%. 흰색 필터 무린싱, 갈색 필터 충분히 린싱. ICE 서버 얼음300g은 별도 레시피 후보."]};
const auditedClever:Recipe={...clever,revision,temperature:{display:"90℃ 이상 (기존 영상 화면 등록값, 재확인 필요)",status:"unreviewed"},grind:{original:"공식 수치 미확인; 목표 배수 3:20~3:40에 맞춤",references:{}},sources:[jisCleverOfficial,evidence("https://coffee4m.com/미스터-클레버-커피-레시피-정인성-바리스타/","2023-03-04 이전 1:12 전사와 버전 구별","partial")],notes:[...clever.notes,"2023-09-07 공식 개정 설명란에서 핵심 1:11 레시피와 HOT 80–100g 가수·ICE 서버 얼음100g 및 비율 유지 시 1–4인분 적용 확인. 현재 8–40g 앱 입력 정책은 별도 드리퍼 용량 검토 대상. 기존 90℃ 이상은 영상 화면 재확인 필요; 설명란만으로는 온도·분쇄도 수치·권장 배전도 미확인."]};
const auditedSwitchHot:Recipe={...switchHot,revision,grind:{...switchHot.grind,references:{encore:{value:{min:16,max:18},basis:"conversion",calibration:"공개 체분포 측정 Encore 개체; 내부 보정 미확인",sources:[measuredSource,...switchHot.sources],note:"기존 C40 26클릭은 직접 실측 행 없음. 인접 25/27의 최근접 Encore 16/18로 범위 산출; 원본 분쇄도 재확인 필요."}}},sources:[...switchHot.sources,evidence("https://gall.dcinside.com/mgallery/board/view/?id=coffee&no=515423","실제 비교 후기: 92℃, 30–30–110–60g, 밸브 시점 일치")],notes:[...switchHot.notes,"HOT 타임라인 사용 사례 교차 확인. 같은 후기에서 K-Ultra 70클릭(TH3 필터) 사용, 영점 미명시로 사용자 영점 환산값에는 미등록."]};
const auditedSwitchIce:Recipe={...switchIce,revision,grind:{...switchIce.grind,references:{encore:{value:16,basis:"conversion",calibration:"공개 체분포 측정 Encore 개체; 내부 보정 미확인",sources:[measuredSource,evidence("https://gall.dcinside.com/mgallery/board/view/?id=coffee&no=520612","ICE 원본 레시피 재전사 C40 25클릭")],note:"C40 25 실측 행과 가장 가까운 Encore 실측 행 16; 거리 0.0486. 동일 추출 결과를 보장하지 않음."}}},sources:[...switchIce.sources,evidence("https://gall.dcinside.com/mgallery/board/view/?id=coffee&no=519464","원본 영상 설명 일부 재인용: 분쇄도는 V60 리버스 기준")],notes:[...switchIce.notes,"ICE 제공용 얼음량과 K-Ultra 영점 미확인. 재전사에서 C40 25클릭 및 시간·물량 대조 확인."]};
export const auditCatalog:readonly Recipe[]=[kasuya46,auditedNeo,anstar,ver2,auditedFour,jis484,yongLight,auditedSwitchHot,auditedSwitchIce,devil,hoffmann,auditedClever];
