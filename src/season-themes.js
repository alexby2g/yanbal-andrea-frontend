
import {themeVars} from './appearance.js';
export const seasonThemes=[
 {key:'christmas',name:'Navidad',glyph:'🎄',palette:{accent:'#9c421e',text:'#673420',background:'#fffaf1',light:'#dcb16b'}},
 {key:'newyear',name:'Año Nuevo',glyph:'✦',palette:{accent:'#61528f',text:'#292442',background:'#f6f3ff',light:'#d9ad60'}},
 {key:'valentine',name:'San Valentín',glyph:'♥',palette:{accent:'#a43359',text:'#63213d',background:'#fff3f7',light:'#e59ab6'}},
 {key:'mother',name:'Día de la Madre',glyph:'❀',palette:{accent:'#9d4a72',text:'#5d3146',background:'#fff4f7',light:'#e1b1ca'}},
 {key:'father',name:'Día del Padre',glyph:'◆',palette:{accent:'#345d78',text:'#253e50',background:'#eef5fa',light:'#98b9d0'}},
 {key:'women',name:'Día de la Mujer',glyph:'✿',palette:{accent:'#80509e',text:'#50306a',background:'#f8f0ff',light:'#c9a0e0'}},
 {key:'spring',name:'Primavera',glyph:'❋',palette:{accent:'#3e7651',text:'#30543a',background:'#f2faed',light:'#b4d28a'}},
 {key:'anniversary',name:'Aniversario',glyph:'✧',palette:{accent:'#906020',text:'#624423',background:'#fffaed',light:'#ddb96e'}},
 {key:'custom',name:'Campaña especial',glyph:'✦',palette:{accent:'#a84632',text:'#4a2c26',background:'#fff8ef',light:'#d6b397'}}
];
export const seasonTheme=k=>seasonThemes.find(t=>t.key===k)||seasonThemes[0];
const hex=(v,f)=>/^#[0-9a-f]{6}$/i.test(v||'')?v:f;
export function seasonalVars(s,a={}){
 const p=seasonTheme(s?.theme).palette,v=s?.palette||p;
 const accent=hex(v.accent,p.accent),text=hex(v.text,p.text),bg=hex(v.background,p.background),light=hex(v.light,p.light);
 const vars={'--season-accent':accent,'--season-text':text,'--season-bg':bg,'--season-light':light};
 if(s?.theme&&s.theme!=='christmas')Object.assign(vars,themeVars({...a,accent,dark:text,background:bg,hero_start:bg,hero_end:bg}));
 return vars;
}
