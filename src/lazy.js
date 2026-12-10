import { defineAsyncComponent,h } from 'vue';
const loading={render:()=>h('p',{class:'empty',role:'status'},'Cargando módulo…')};
const unavailable={render:()=>h('div',{class:'empty',role:'alert'},[h('p','No se pudo cargar este módulo.'),h('button',{type:'button',class:'outline',onClick:()=>location.reload()},'Recargar página')])};
export function lazyModule(loader){
 return defineAsyncComponent({loader,loadingComponent:loading,errorComponent:unavailable,delay:180,timeout:30000,onError(error,retry,fail,attempts){if(attempts===1)retry();else fail();}});
}
