<script setup>
import {ref,watch} from 'vue';
const props=defineProps({src:{type:String,required:true},title:{type:String,default:''},poster:{type:String,default:''}});
const failed=ref(false);watch(()=>props.src,()=>failed.value=false);
</script><template><section class="product-video"><h3>Video · {{title}}</h3><video :key="src" :src="src" :poster="poster||undefined" controls playsinline preload="none" :aria-label="'Video de '+title" @error="failed=true">Tu navegador no admite este video.</video><p v-if="failed">No se pudo reproducir el video en este dispositivo. <a :href="src" target="_blank" rel="noopener">Abrir archivo</a></p></section></template>