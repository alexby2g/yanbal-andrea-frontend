<script setup>
import {ref,computed} from 'vue';
import {QBtn,QIcon} from 'quasar';
import {pwaInstalled,pwaOnline,pwaPrompt,pwaWaiting,pwaNotice,installPwa,activatePwaUpdate} from './pwa.js';
const props=defineProps({admin:Boolean,editing:Boolean});
const instructions=ref(false),dismissed=ref(false);
const apple=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const android=/Android/i.test(navigator.userAgent);
const showInstall=computed(()=>!pwaInstalled.value&&!dismissed.value&&pwaOnline.value);
async function install(){if(pwaPrompt.value){const accepted=await installPwa();if(!accepted)instructions.value=true;}else instructions.value=!instructions.value;}
function retry(){window.location.reload();}
function update(){if(props.editing&&!confirm('Hay un editor o una operación abierta. Si actualizas, podrías perder cambios sin guardar. ¿Actualizar de todas formas?'))return;activatePwaUpdate();}
</script>
<template>
<section v-if="showInstall||!pwaOnline||pwaWaiting||pwaNotice" class="pwa-area" :class="{'pwa-admin':admin}">
 <div v-if="!pwaOnline" class="pwa-offline" role="alert"><q-icon name="wifi_off" size="24px"/><div><strong>Sin conexión a internet</strong><p>{{admin?'Conserva esta pantalla y vuelve a conectarte antes de guardar cambios. No hay guardado sin conexión.':'Conéctate para ver los productos y campañas vigentes.'}}</p></div><q-btn v-if="!admin" flat no-caps icon="refresh" label="Reintentar" @click="retry"/></div>
 <div v-if="pwaWaiting" class="pwa-update" role="status"><q-icon name="system_update" size="24px"/><div><strong>Actualización disponible</strong><p>Actualiza cuando hayas terminado de editar.</p></div><q-btn color="primary" unelevated no-caps label="Actualizar" @click="update"/></div>
 <div v-if="showInstall" class="pwa-banner"><img src="/app-icons/icon-192.png" alt="" width="44" height="44"/><div><strong>Yanbal con Andrea en tu pantalla</strong><p>Abre el catálogo y la revista como una aplicación.</p></div><q-btn color="primary" unelevated no-caps icon="install_mobile" label="Instalar app" @click="install"/><q-btn flat round dense icon="close" aria-label="Ocultar invitación de instalación" @click="dismissed=true;instructions=false"/></div>
 <div v-if="showInstall&&instructions" class="pwa-instructions"><h3>Instalar en tu dispositivo</h3><p v-if="apple">Abre esta página en Safari, toca Compartir, selecciona «Añadir a pantalla de inicio» y, si aparece, activa «Abrir como app web».</p><p v-else-if="android">Abre esta página en Chrome. En el menú de tres puntos, selecciona «Instalar aplicación» o «Añadir a pantalla de inicio».</p><p v-else>En Chrome o Edge busca el icono de instalación en la barra de direcciones o la opción «Instalar esta página como aplicación» en el menú. En Mac también puedes usar Safari y «Añadir al Dock» si está disponible.</p><p>Si estás dentro de WhatsApp, Instagram o Facebook, abre el enlace en el navegador del dispositivo. La disponibilidad depende del navegador.</p><small>Necesitas internet para consultar el catálogo actualizado. Es posible que debas iniciar sesión otra vez en el panel.</small></div>
 <p v-if="pwaNotice" class="pwa-notice" role="status">{{pwaNotice}} <button type="button" @click="pwaNotice=''">Cerrar</button></p>
</section>
</template>