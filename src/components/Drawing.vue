<template>
  <div class="drawing-shell" v-loading="loading" >
    <el-tabs v-model="activeName" class="drawing" tab-position="bottom">
    <el-tab-pane v-for="tab in viewTabs"
        :key="tab.name"
        :label="tab.name"
        :name="tab.name"
        :closable=false
        default-value=0
      >
      <View v-bind="tab.props" />
    </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script setup lang="ts">
const props = defineProps<{
  file: File
}>()

import { ElTabs, ElTabPane, vLoading } from 'element-plus';
import { FetchDrawing } from "../utils/FetchDrawing";
import { type App, onMounted, onBeforeUnmount } from "vue";
import { SGDb, cad, useProgressStore, type Db, SGBlock } from "sgcad"
import { ref } from 'vue'

import View from './View.vue';
import {ViewProps} from "./ViewProps"
import { cosDownload } from "@/utils/Cos"
import { fileUpload } from "@/utils/FileUpload"
const loading = ref(true)
const activeName = ref('')

let aborter: AbortController | null = null;

const progressStore = useProgressStore()
const backgroundColor = ref('black')
interface ViewTab{
  name: string,
  props: ViewProps
}
const viewTabs = ref<ViewTab[]>([])


const addViewTab = (viewTab: ViewTab) => {

  viewTabs.value.push(viewTab)
}

onMounted(async () => {
  progressStore.percent = 0
  //const userStore = useUserStore()
  //await waitUntil(() => userStore.user !== "");
  const file = props.file
  aborter = new AbortController();
  let db: Db | undefined = undefined
  if (file.size > 0) {
    db = await fileUpload(file, aborter.signal)
  } else {
    const drawingName = file.name
    if (drawingName.endsWith(".pb")) {
      db = await FetchDrawing(`/dwg/${drawingName}`)
    } else {
      db = await cosDownload(`/${drawingName}.pb.${window.encoding}`)
    }
  }

  if (!db)
    return
  const sgdb = new SGDb()
  SGDb.setCurrentDb(sgdb)
  sgdb.populate(db)

  await sgdb.textStyleTableTable.waitForFontFiles()
  const blockTable = sgdb.blockTable

  const layouts: cad.Layout[] = db.layouts


  const n = layouts.length
  for (let i = 0; i < n; i++) {
    const layout = layouts[i]
    const blockid = layout.paperSpaceId
    const block = blockTable.getById(blockid)
    if (block) {
      const name = layout.name
      const props = { db: sgdb, block, isModel: i === 0, backgroundColor: backgroundColor.value };
      viewTabs.value.push({name, props})
    }
  }
  if (viewTabs.value.length > 0) {
    activeName.value = viewTabs.value[0].name
  }
  loading.value = false;
});



progressStore.$subscribe((mutation, state) => {
  const percent = state.percent
  if (percent === 0) {
    loading.value = true
  }

  if (percent === 100) {
    loading.value = false
  }
})

onBeforeUnmount(() => {
  // for (const [element, app] of appMap) {
  //   app.unmount()
  //   element.remove()
  // }
  // appMap.clear()


})
// const removing = (args: RemoveEventArgs) => {

//   const removedIndex = args.removedIndex
//   const tabObj = TabInstance.value!.ej2Instances;
//   const existItems = tabObj.items
//   const currItem = existItems[removedIndex]
//   const content = currItem.content
//   const app = appMap.get(content)
//   if(app){
//     app.unmount()
//     appMap.delete(content)
//   }
//   const n = existItems.length
//   if (removedIndex === (n - 2)) {
//     tabObj.select(n - 3)
//   }
// }
</script>

<style scoped>
.drawing-shell {
  position: relative;
  width: 100%;
  height: 100%;
  overflow-y: hidden;
}

.drawing {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.drawing :deep(.el-tabs__content) {
  flex: 1;
  overflow: hidden;
}

.drawing :deep(.el-tabs__header) {
  margin-top: 0px;
}

.tab-pane-content {
  width: 100%;
  height: 100%;
  overflow: hidden;
  position: relative;
}

.drawing-shell :deep(.el-loading-mask) {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}
.drawing-shell :deep(.el-loading-spinner) {
  display: flex;
  align-items: center;
  justify-content: center;

}
.pane-content {
  width: 100%;
  height: 100%;
}
</style>