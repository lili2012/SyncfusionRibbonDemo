<template>
  <el-table :data="tableData" highlight-current-row height="100%" style="width: 100%;" @row-click="onSelect">
    <el-table-column prop="filename" label="图名" width="700" />
    <el-table-column prop="size" label="大小" />
  </el-table>

</template>

<script setup lang="ts">
const emit = defineEmits(['openFile'])
import { ElTable, ElTableColumn } from 'element-plus';
import { onMounted, ref } from 'vue'
import { UploadService, rpcImpl, DwgGzDrawingList } from "sgcad";

type DrawingRow = {
  filename: string
  size: string
  sha256: string
}

const tableData = ref<DrawingRow[]>([])
function bytesForHuman(bytes: number): string {
    let units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']

    let i = 0
    
    for (i; bytes > 1024; i++) {
        bytes /= 1024;
    }

    return bytes.toFixed(1) + ' ' + units[i]
}
onMounted(async () => {
  const upload = new UploadService(rpcImpl, false, false);
  const response = await upload.getDrawings({});
  response.drawings.forEach((drawing: DwgGzDrawingList) => {
    tableData.value.push({ filename: drawing.filename, size: bytesForHuman(drawing.fileSize), sha256: drawing.sha256 })
  })
})


const onSelect = (row: DrawingRow | null) => {
  if (!row) return
  const drawingName = row.sha256
  const file = new File([""], drawingName)
  const originalFileName = row.filename
  emit('openFile', file, originalFileName)
}

</script>
<style></style>