const inlineAssets = typeof __INLINE_ASSETS__ === 'undefined' ? null : __INLINE_ASSETS__;
export const assetUrl = file => inlineAssets?.[file] ?? 'assets/'+file;
export const catalogue = [
 {id:'taro',name:'栗子',english:'Chestnut',breed:'栗子 · 3D 虎斑猫',latin:'Brown Tabby',coats:[['棕虎斑加白','#89725c']]},
 {id:'huajuan',name:'花卷',english:'Huajuan',breed:'花卷 · 实拍猫',latin:'Live-action tabby',coats:[['狸花加白','#a79a83']]},
 {id:'mist',name:'雾雾',english:'Misty',breed:'英国短毛猫',latin:'British Shorthair',coats:[['蓝灰色','#899199'],['丁香色','#ae9994'],['奶油色','#e2c596']]},
 {id:'mousse',name:'奶盖',english:'Mochi',breed:'布偶猫',latin:'Ragdoll',coats:[['海豹色','#77604c'],['蓝双色','#8e989e'],['淡紫色','#b7a5a2']]},
 {id:'amber',name:'橘子',english:'Clementine',breed:'中华田园猫',latin:'Chinese Domestic',coats:[['橘虎斑','#cc8a49'],['银虎斑','#aaa9a1'],['棕虎斑','#907358']]}
];
export const partNames = {head:'额头',chin:'下巴',back:'背部',paw:'前爪',tail:'尾巴'};
export const reactions = {
 head:[['蹭蹭你','歪过头，把软乎乎的额头贴了过来。'],['眯起眼睛','眯起眼睛，偏过脸，顺着你的手蹭了一下。']],
 chin:[['呼噜中','扬起下巴，喉咙里响起低低的呼噜声。'],['抬起下巴','又把下巴抬高了一点，等着你继续挠。']],
 back:[['伸懒腰','压低胸口，伸直两只前爪，舒舒服服地伸了个懒腰。'],['舒服极了','脊背轻轻起伏，又慢慢放松下来。']],
 paw:[['收回爪子','把重心移向另一边，低头举起了你碰到的前爪。'],['有点怕痒','低头瞧了瞧抬起的爪子，又把它轻轻放下来。']],
 tail:[['摇摇尾巴','转过头去，卷起的尾尖也跟着晃了晃。'],['留意着你','晃了晃尾巴，好奇地望向你。']]
};
export const geometry =
{"mist":{"eye":[[0.29667,0.21778],[0.46333,0.24222]],"ears":[[0.26,0.12556],[0.58333,0.16222]],"paws":[[0.23,0.92778],[0.41833,0.92778]],"nose":[0.36333,0.27778],"tail":[0.725,0.90778],"chest":[0.37,0.47556],"head":[0.36833,0.23667]},"mousse":{"eye":[[0.31333,0.21],[0.46667,0.23444]],"ears":[[0.255,0.11111],[0.59167,0.14]],"paws":[[0.23,0.92667],[0.37833,0.93111]],"nose":[0.375,0.28],"tail":[0.78667,0.90778],"chest":[0.41833,0.48444],"head":[0.39333,0.23444]},"amber":{"eye":[[0.23333,0.22667],[0.38833,0.24778]],"ears":[[0.19,0.12889],[0.48167,0.15444]],"paws":[[0.21,0.93],[0.355,0.93778]],"nose":[0.29333,0.28889],"tail":[0.64833,0.91667],"chest":[0.3,0.46667],"head":[0.305,0.23778]}};
const lines={
 home:'<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/>',
 book:'<path d="M5 4h13a1 1 0 0 1 1 1v15H6a2 2 0 0 1-2-2V6a2 2 0 0 1 1-2Z"/><path d="M8 4v12m-3 1h14m-7-9h4"/>',
 volume:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l5 6m0-6-5 6"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/>',
 collapse:'<path d="M9 4v5H4m11-5v5h5m0 6h-5v5m-6 0v-5H4"/>',
 sliders:'<path d="M4 7h8m4 0h4M4 17h3m4 0h9"/><circle cx="14" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
 paw:'<ellipse cx="5" cy="10" rx="2" ry="2.7" transform="rotate(-25 5 10)"/><ellipse cx="9.5" cy="6" rx="1.9" ry="2.7"/><ellipse cx="15" cy="6.4" rx="1.9" ry="2.7" transform="rotate(12 15 6.4)"/><ellipse cx="19.5" cy="10.5" rx="1.8" ry="2.6" transform="rotate(25 19.5 10.5)"/><path d="M5.4 17q.1-2.1 2.3-3.6c2-1.6 2.2-3.7 4.6-3.7 2.3 0 2.7 2.1 4.6 3.7q2.2 1.7 2.1 3.9c-.1 2.4-2.1 3.4-4.3 2.7q-2.5-1.1-5.1-.1c-2.3.9-4.3-.3-4.2-2.9Z"/>',
 arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',check:'<path d="m5 12 4 4L19 6"/>',
 heart:'<path d="M20.8 5.9c-2.2-2.3-6-1.7-8.8 1.3C9.2 4.2 5.4 3.6 3.2 5.9c-2.2 2.4-1.6 5.9 1 8.5L12 21l7.8-6.6c2.6-2.6 3.2-6.1 1-8.5Z"/>',
 openbook:'<path d="M12 6q-4-3-10-2v14q5-1 10 2 5-3 10-2V4q-6-1-10 2zm0 0v14"/>',
 swap:'<path d="M3 8h16m-4-4 4 4-4 4m6 4H5m4-4-4 4 4 4"/>',
 close:'<path d="m6 6 12 12m0-12L6 18"/>', dot:'<circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/>'
};
export function icon(k){
 const fill=k==='pawfill';return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(fill?'.4':'1.75')+'" stroke-linecap="round" stroke-linejoin="round">'+(lines[fill?'paw':k]||'')+'</svg>';
}
export function drawing(k){
 const cat='<path d="M11 27q-2-8 0-17l10 7q6-2 13 0l7-7q3 8 1 16c1 10-3 16-15 16S10 37 11 27Z"/><path d="m16 28 5 1m10 0 5-1m-13 5 3 2 3-2m-3 2v2M6 29l7 1m-5 5 5-2m26-2 6-2m-6 5 5 1"/>';
 const art=k==='paw'?'<path d="M12 37c0-5 5-7 8-11 4-6 9-6 12 0 3 4 8 6 8 11 0 4-5 6-10 4q-4-2-8 0c-5 2-10 0-10-4Z"/><ellipse cx="11" cy="24" rx="3.5" ry="5.2" transform="rotate(-24 11 24)"/><ellipse cx="20" cy="15" rx="3.5" ry="5.5"/><ellipse cx="30" cy="14" rx="3.5" ry="5.5" transform="rotate(12 30 14)"/><ellipse cx="40" cy="22" rx="3.5" ry="5" transform="rotate(26 40 22)"/>':cat+(k==='head'?'<path d="M19 11q4-4 9-4m-3 5 7-3"/>':'<path d="M20 45q6 4 11 0m-9 5 6 1"/>');
 return '<svg aria-hidden="true" viewBox="0 0 52 54" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+art+'</svg>';
}
