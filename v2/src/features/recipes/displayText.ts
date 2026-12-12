import type {Amount,BrewPlan} from "./recipe.ts";

const grams=(a:Amount)=>typeof a==="number"?a+"g":a.min+"~"+a.max+"g";
// Display wording only. Keep audited recipe data, IDs, values and notes intact.
export function inputSummary(plan:BrewPlan,optionalBypass:boolean):{label:string;amount:string|null;note:string}{
 const w=plan.water;
 if(plan.totalInput===null)return {label:"얼음 포함 총량",amount:null,note:w.iceMinimum!==undefined?"얼음은 최소 "+w.iceMinimum+"g을 사용하세요. 총량은 얼음 양에 따라 달라집니다.":"얼음 양에 따라 총량이 달라집니다."};
 const hasIce=w.ice!==undefined;
 return {label:hasIce?"물과 얼음 합계":"총 사용 물량",amount:grams(plan.totalInput),note:(optionalBypass?"권장 후가수 포함. ":"")+"실제로 추출된 커피의 양과는 다를 수 있습니다."};
}
export function brewInstruction(text:string):string{
 return text.replaceAll("실제 완전 배수 이후","물이 모두 빠진 뒤")
  .replaceAll("실제 완전 배수 확인","물이 모두 빠질 때까지 기다리기")
  .replaceAll("실제 배수 완료까지 대기","물이 모두 빠질 때까지 기다리기")
  .replaceAll("실제 배수 상태 확인","물이 빠지는 상태 확인")
  .replaceAll("실제 추출 완료까지 대기","추출이 끝날 때까지 기다리기")
  .replaceAll("완전 배수","물이 모두 빠짐")
  .replaceAll("얼음 질량은 원본 미지정","얼음 양은 따로 정해져 있지 않음")
  .replaceAll("원본에 질량 미지정","정해진 양 없음")
  .replaceAll("질량 미지정","정해진 양 없음")
  .replaceAll("1차 교반","처음 젓기")
  .replaceAll("2차 교반","다시 젓기")
  .replaceAll("교반","젓기")
  .replaceAll("최종 오픈 · 배수","스위치 열기 · 물 빼기")
  .replaceAll("선택 희석","취향에 따라 물 추가")
  .replaceAll("실제 투입수","지금까지 부은 물")
  .replaceAll("저울 목표량","저울에 표시될 물량")
  .replaceAll("도징","원두량")
  .replaceAll("잔수가 남아 있어도","물이 남아 있어도")
  .replaceAll("선투입","먼저 넣기")
  .replaceAll("시연값","영상에서 사용한 값");
}
