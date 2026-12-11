// These keys are also the discovery IDs in existing journal saves.
export const tabbyParts = {
  ear:   ['耳朵','动动耳朵','把你碰到的那只耳朵向后转了转，又轻快地竖起来。'],
  head:  ['额头','低头蹭蹭','低下头，把两耳之间的绒毛贴向你的手。'],
  nose:  ['鼻尖','嗅了嗅','先往后缩了一下，又探过鼻尖闻了闻。'],
  cheek: ['脸颊','蹭你的手','把脸偏过来，顺着你的手蹭了一下。'],
  chin:  ['下巴','眯起眼睛','把下巴迎向你的手，眼睛慢慢眯起来。'],
  chest: ['胸口','伸长脖子','挺起白绒绒的胸口，伸长脖子让你摸。'],
  back:  ['背部','拱起背','顺着你的手抬起了背，尾巴也轻轻弯起来。'],
  flank: ['腰侧','回头看你','腰身往旁边一弯，回头找你的手。'],
  belly: ['肚子','有点怕痒','收了收肚子，往另一侧躲了一下。'],
  paw:   ['前爪','抬起前爪','把重心移到另一侧，抬起了前爪。'],
  hind:  ['后腿','收起后爪','轻轻提起后爪，片刻后又放了下来。'],
  tail:  ['尾巴','甩甩尾尖','回头看了一眼，尾巴从根部一路摆到尾尖。']
};
export const modelParts = Object.keys(tabbyParts);
export const limbPart = part => part === 'paw' || part === 'hind';
export function touchLabel(part,side) {
  const which=side===1?'右':'左';
  if(part==='chin')return '挠下巴';
  if(part==='ear')return '摸'+which+'耳';
  if(part==='paw')return '碰'+which+'前爪';
  if(part==='hind')return '摸'+which+'后腿';
  return '摸'+tabbyParts[part][0];
}
