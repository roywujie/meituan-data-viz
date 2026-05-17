<template>
  <div class="app-container">
    <header class="app-header">
      <div class="header-left">
        <div class="logo">
          <el-icon :size="28" color="#2563eb"><PieChart /></el-icon>
          <span class="logo-text">美团数据分析工具</span>
        </div>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="triggerUpload">
          <el-icon><Upload /></el-icon>
          导入Excel
        </el-button>
        <el-button type="default" @click="clearAll">
          <el-icon><Delete /></el-icon>
          清空
        </el-button>
      </div>
    </header>

    <main class="app-main">
      <!-- 导入区域 -->
      <div class="section import-section">
        <h2><el-icon><Upload /></el-icon> 数据导入</h2>
        <div class="upload-area" @click="triggerUpload">
          <el-icon class="upload-icon"><UploadFilled /></el-icon>
          <p class="upload-text">点击选择Excel文件</p>
          <p class="upload-hint">支持 .xlsx, .xls, .csv 格式</p>
        </div>

        <div v-if="uploading" class="progress-section">
          <el-progress :percentage="progress" :text-inside="true" :stroke-width="20" />
          <p class="progress-text">{{ progressText }}</p>
        </div>

        <div v-if="excelData" class="data-summary">
          <el-descriptions :column="3" border>
            <el-descriptions-item label="文件名">{{ excelData.fileName }}</el-descriptions-item>
            <el-descriptions-item label="数据行数">{{ excelData.totalRows }}</el-descriptions-item>
            <el-descriptions-item label="字段数">{{ excelData.headers.length }}</el-descriptions-item>
          </el-descriptions>
        </div>
      </div>

      <!-- 数据表格 -->
      <div v-if="excelData" class="section table-section">
        <h2 class="collapsible-header" @click="tableCollapsed = !tableCollapsed">
          <el-icon><Document /></el-icon> 数据预览
          <el-icon class="collapse-icon" :class="{ rotated: tableCollapsed }">
            <ArrowDown />
          </el-icon>
        </h2>
        <div v-show="!tableCollapsed" class="table-container" ref="tableContainer"></div>
        <p v-show="!tableCollapsed && tableData.length > 0" class="table-note">
          显示前10行，共{{ tableData.length }}行数据
        </p>
      </div>

      <!-- 图表配置 -->
      <div v-if="excelData" class="section config-section">
        <h2><el-icon><Setting /></el-icon> 图表配置</h2>
        <div class="config-grid">
          <div class="config-item">
            <label>X轴字段：</label>
            <el-select v-model="chartConfig.xAxis" placeholder="请选择">
              <el-option v-for="h in headers" :key="h" :label="h" :value="h" />
            </el-select>
          </div>
          <div class="config-item">
            <label>Y轴字段：</label>
            <el-select v-model="chartConfig.yAxis" multiple placeholder="请选择">
              <el-option v-for="h in headers" :key="h" :label="h" :value="h" />
            </el-select>
          </div>
          <div class="config-item">
            <label>图表类型：</label>
            <el-select v-model="chartConfig.type" style="width: 150px">
              <el-option label="折线图" value="line" />
              <el-option label="柱状图" value="bar" />
              <el-option label="面积图" value="area" />
            </el-select>
          </div>
          <div class="config-item">
            <el-button type="primary" @click="generateChart">
              <el-icon><TrendCharts /></el-icon>
              生成图表
            </el-button>
          </div>
        </div>
      </div>

      <!-- 图表展示 -->
      <div v-if="hasChart" class="section chart-section">
        <h2><el-icon><DataLine /></el-icon> 图表展示</h2>
        <div class="chart-container" ref="chartRef"></div>
        <div class="chart-actions">
          <el-button type="primary" @click="exportChart">
            <el-icon><Download /></el-icon>
            导出图片
          </el-button>
        </div>
      </div>
    </main>

    <input type="file" ref="fileInput" class="hidden-file" accept=".xlsx,.xls,.csv" @change="handleFileSelect" />
  </div>
</template>

<script setup>
import { ref, nextTick, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import axios from 'axios'
import { ElMessage } from 'element-plus'
import {
  PieChart, Upload, UploadFilled, Document, Setting, TrendCharts, DataLine, Download, Delete, ArrowDown
} from '@element-plus/icons-vue'

// 状态
const fileInput = ref(null)
const tableContainer = ref(null)
const chartRef = ref(null)
const uploading = ref(false)
const progress = ref(0)
const progressText = ref('准备上传...')
const excelData = ref(null)
const tableData = ref([])
const headers = ref([])
const tableCollapsed = ref(false)

let chartInstance = null

const chartConfig = ref({
  xAxis: '',
  yAxis: [],
  type: 'line'
})

const hasChart = ref(false)

// 文件处理
const triggerUpload = () => {
  fileInput.value?.click()
}

const handleFileSelect = async (event) => {
  const file = event.target.files?.[0]
  if (!file) return

  await processFile(file)
  event.target.value = ''
}

const processFile = async (file) => {
  const ext = file.name.split('.').pop().toLowerCase()
  if (!['xlsx', 'xls', 'csv'].includes(ext)) {
    ElMessage.error('只支持 .xlsx, .xls, .csv 格式')
    return
  }

  uploading.value = true
  progress.value = 5
  progressText.value = '准备上传...'

  try {
    await uploadToBackend(file)
  } catch (error) {
    console.error('上传失败：', error)
    ElMessage.error(error.response?.data?.error || '文件上传失败，请重试')
  } finally {
    setTimeout(() => {
      uploading.value = false
      progress.value = 0
    }, 500)
  }
}

// 后端处理
const uploadToBackend = async (file) => {
  progress.value = 10
  progressText.value = '正在上传...'

  const formData = new FormData()
  formData.append('file', file)

  try {
    const response = await axios.post('/api/upload', formData, {
      onUploadProgress: (e) => {
        if (e.lengthComputable) {
          const uploadProgress = Math.round((e.loaded / e.total) * 100)
          progress.value = Math.min(uploadProgress, 90)
          progressText.value = `上传中... ${progress.value}%`
        }
      },
      timeout: 60000 // 60秒超时
    })

    progress.value = 95
    progressText.value = '处理数据...'

    if (response.data.success) {
      progress.value = 100
      progressText.value = '解析完成！'

      excelData.value = response.data.data
      headers.value = excelData.value.headers.map(h => String(h))
      tableData.value = excelData.value.rows.map(row =>
        headers.value.map((h, i) => row[i] !== undefined ? String(row[i]) : '')
      )

      await nextTick()
      renderTable()

      ElMessage.success(`成功加载 ${excelData.value.totalRows} 行数据！`)
    } else {
      ElMessage.error(response.data.error || '上传失败')
    }
  } catch (error) {
    console.error('上传失败：', error)
    if (error.code === 'ECONNABORTED') {
      ElMessage.error('请求超时，请检查文件大小或网络连接')
    } else {
      ElMessage.error(error.response?.data?.error || '文件上传失败，请重试')
    }
    throw error
  }
}

// 渲染表格 - 只显示前10行
const renderTable = () => {
  if (!tableContainer.value || !headers.value.length) return

  const container = tableContainer.value
  container.innerHTML = ''

  const table = document.createElement('table')
  table.className = 'data-table'

  // 表头
  const thead = document.createElement('thead')
  const headerRow = document.createElement('tr')
  headers.value.forEach(header => {
    const th = document.createElement('th')
    th.textContent = header
    headerRow.appendChild(th)
  })
  thead.appendChild(headerRow)
  table.appendChild(thead)

  // 数据 - 只显示前10行
  const tbody = document.createElement('tbody')
  tableData.value.slice(0, 10).forEach((row, index) => {
    const tr = document.createElement('tr')
    row.forEach(cell => {
      const td = document.createElement('td')
      td.textContent = cell || ''
      tr.appendChild(td)
    })
    tbody.appendChild(tr)
  })
  table.appendChild(tbody)

  container.appendChild(table)
}

// 生成图表
const generateChart = async () => {
  if (!chartConfig.value.xAxis) {
    ElMessage.warning('请选择X轴字段')
    return
  }
  if (chartConfig.value.yAxis.length === 0) {
    ElMessage.warning('请选择至少一个Y轴字段')
    return
  }

  await nextTick()
  renderChart()
}

const renderChart = () => {
  if (!chartRef.value) {
    console.error('图表容器不存在')
    return
  }

  console.log('开始渲染图表...')

  // 先设置hasChart让容器显示
  hasChart.value = true

  nextTick(() => {
    if (chartInstance) {
      chartInstance.dispose()
    }

    try {
      chartInstance = echarts.init(chartRef.value)

      const xIndex = headers.value.indexOf(chartConfig.value.xAxis)
      const xData = tableData.value.map(row => row[xIndex] || '')

      const series = chartConfig.value.yAxis.map((field, index) => {
        const fieldIndex = headers.value.indexOf(field)
        const data = tableData.value.map(row => {
          const val = parseFloat(row[fieldIndex])
          return isNaN(val) ? 0 : val
        })

        return {
          name: field,
          type: chartConfig.value.type === 'area' ? 'line' : chartConfig.value.type,
          data: data,
          smooth: true,
          areaStyle: chartConfig.value.type === 'area' ? { opacity: 0.3 } : undefined,
          itemStyle: { color: getColor(index) },
          lineStyle: { color: getColor(index), width: 2 }
        }
      })

      const option = {
        title: {
          text: '数据分析图表',
          left: 'center'
        },
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          data: chartConfig.value.yAxis,
          top: 30
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          top: 80,
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: xData,
          axisLabel: {
            rotate: 30
          }
        },
        yAxis: {
          type: 'value'
        },
        series: series,
        dataZoom: [
          { type: 'inside' },
          { type: 'slider', bottom: 10 }
        ]
      }

      console.log('图表配置:', option)
      chartInstance.setOption(option)
      chartInstance.resize()
      console.log('图表渲染完成')
    } catch (error) {
      console.error('图表渲染错误:', error)
      ElMessage.error('图表渲染失败')
    }
  })
}

const getColor = (index) => {
  const colors = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']
  return colors[index % colors.length]
}

const exportChart = () => {
  if (!chartInstance) {
    ElMessage.warning('请先生成图表')
    return
  }
  const url = chartInstance.getDataURL({
    type: 'png',
    pixelRatio: 2,
    backgroundColor: '#ffffff'
  })
  const link = document.createElement('a')
  link.href = url
  link.download = `chart_${Date.now()}.png`
  link.click()
  ElMessage.success('导出成功！')
}

const handleResize = () => {
  chartInstance?.resize()
}

const clearAll = () => {
  excelData.value = null
  tableData.value = []
  headers.value = []
  hasChart.value = false
  chartConfig.value = { xAxis: '', yAxis: [], type: 'line' }
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
  ElMessage.success('已清空')
}

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
})
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  background: #f5f7fa;
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: white;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
}

.header-right {
  display: flex;
  gap: 12px;
}

.app-main {
  max-width: 1400px;
  margin: 0 auto;
  padding: 24px;
}

.section {
  background: white;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.section h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 20px 0;
  font-size: 18px;
  color: #1f2937;
}

.collapsible-header {
  cursor: pointer;
  user-select: none;
}

.collapse-icon {
  margin-left: auto;
  transition: transform 0.3s;
}

.collapse-icon.rotated {
  transform: rotate(-90deg);
}

.upload-area {
  border: 2px dashed #d1d5db;
  border-radius: 12px;
  padding: 60px 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
}

.upload-area:hover {
  border-color: #2563eb;
  background: #f0f7ff;
}

.upload-icon {
  font-size: 48px;
  color: #2563eb;
  margin-bottom: 12px;
}

.upload-text {
  font-size: 18px;
  color: #374151;
  margin: 0 0 8px 0;
}

.upload-hint {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

.progress-section {
  margin-top: 20px;
  text-align: center;
}

.progress-text {
  margin-top: 10px;
  color: #374151;
}

.data-summary {
  margin-top: 20px;
}

.table-container {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.data-table th,
.data-table td {
  border: 1px solid #e5e7eb;
  padding: 10px 12px;
  text-align: left;
}

.data-table th {
  background: #f9fafb;
  font-weight: 600;
  color: #1f2937;
}

.data-table td {
  color: #374151;
}

.data-table tbody tr:hover {
  background: #f9fafb;
}

.table-note {
  margin: 12px 0 0 0;
  font-size: 13px;
  color: #6b7280;
}

.config-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  align-items: end;
}

.config-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.config-item label {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.chart-container {
  height: 500px;
  width: 100%;
}

.chart-actions {
  margin-top: 16px;
  text-align: right;
}

.hidden-file {
  display: none;
}
</style>
