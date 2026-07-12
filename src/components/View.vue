<template>
  <div class="canvasContainer" ref="canvasContainer" :style="{ cursor: customCursor }"></div>
</template>

<script setup lang="ts">

const props = defineProps<ViewProps>()
import { ViewProps } from "./ViewProps"
import { SGDb, Viewport, SGBlock } from "sgcad"

import { useTemplateRef, onMounted, onBeforeUnmount, ref } from "vue";

const canvasContainer = useTemplateRef('canvasContainer')
const customCursor = ref("url('svg/black.png') 64 64, auto");
let viewport: Viewport | undefined

onMounted(() => {

  if (props.backgroundColor === "black") {
    customCursor.value = "url('svg/white.png') 64 64, auto";
  }
  viewport = new Viewport(canvasContainer.value!, props.block, props.db, props.isModel, props.backgroundColor)
})

onBeforeUnmount(() => {
  if (viewport) {
    viewport.despose()
    viewport = undefined
  }

})

</script>
<style scoped>
.canvasContainer {
  height: 100%;
  width: 100%;
}
</style>
