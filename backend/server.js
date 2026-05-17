const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { Low } = require('lowdb');
const { JSONFile } = require('lowdb/node');

const app = express();
const PORT = 8080;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.use((req, res, next) => {
  const start = Date.now();
  console.log(`[${new Date().toLocaleString()}] 🌐 ${req.method} ${req.url}`);
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${new Date().toLocaleString()}] ✅ ${req.method} ${req.url} - ${res.statusCode} (${duration}ms)`);
  });
  next();
});

const dbFile = path.join(__dirname, 'db.json');
const adapter = new JSONFile(dbFile);
const db = new Low(adapter, {
  tasks: [],
  schemes: []
});

async function initDb() { await db.read(); if (!db.data) db.data = { tasks: [], schemes: [] }; await db.write(); }
initDb();

async function saveTask(task) {
  await db.read();
  const index = db.data.tasks.findIndex(t => t.id === task.id);
  if (index >= 0) {
    db.data.tasks[index] = task;
  } else {
    db.data.tasks.push(task);
  }
  await db.write();
}

app.post('/api/task', async (req, res) => {
  try {
    const taskId = uuidv4();
    console.log(`[${new Date().toLocaleString()}] 📥 创建任务: ${taskId}`);
    const task = {
      id: taskId,
      status: 'completed',
      headers: req.body.headers,
      data: req.body.data,
      fileName: req.body.fileName,
      createdAt: Date.now()
    };
    await saveTask(task);
    console.log(`[${new Date().toLocaleString()}] ✅ 任务保存成功: ${taskId}, ${task.data.length} 行`);
    res.json({ success: true, taskId });
  } catch (e) {
    console.error(`[${new Date().toLocaleString()}] ❌ 创建任务失败:`, e);
    res.status(500).json({ success: false, error: e.message });
  }
});

app.get('/api/task/:taskId', async (req, res) => {
  await db.read();
  const task = db.data.tasks.find(t => t.id === req.params.taskId);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  console.log(`[${new Date().toLocaleString()}] 📋 获取任务: ${req.params.taskId}`);
  res.json(task);
});

app.get('/api/data/:taskId', async (req, res) => {
  await db.read();
  const task = db.data.tasks.find(t => t.id === req.params.taskId);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  const page = parseInt(req.query.page) || 1;
  const limit = Math.min(parseInt(req.query.limit) || 100, 1000);
  const start = (page - 1) * limit;
  const end = start + limit;
  console.log(`[${new Date().toLocaleString()}] 📋 获取数据: TaskID=${req.params.taskId}, Page=${page}, Limit=${limit}`);
  res.json({
    headers: task.headers,
    data: task.data.slice(start, end),
    total: task.data.length,
    page, limit
  });
});

app.get('/api/schemes', async (req, res) => {
  await db.read();
  console.log(`[${new Date().toLocaleString()}] 📋 获取方案列表`);
  res.json(db.data.schemes);
});

app.post('/api/schemes', async (req, res) => {
  const scheme = { id: uuidv4(), ...req.body, createdAt: Date.now() };
  await db.read();
  db.data.schemes.push(scheme);
  await db.write();
  console.log(`[${new Date().toLocaleString()}] 💾 保存方案: ${scheme.name}`);
  res.json(scheme);
});

app.delete('/api/schemes/:id', async (req, res) => {
  await db.read();
  db.data.schemes = db.data.schemes.filter(s => s.id !== req.params.id);
  await db.write();
  console.log(`[${new Date().toLocaleString()}] 🗑️ 删除方案: ${req.params.id}`);
  res.json({ success: true });
});

app.get('/', (req, res) => {
  console.log(`[${new Date().toLocaleString()}] 🏠 访问首页`);
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

app.listen(PORT, () => {
  console.log('');
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║        🚀 美团数字化工具 V2.0 后端服务已启动         ║');
  console.log('╠════════════════════════════════════════════════════════╣');
  console.log(`║  📍 服务地址: http://localhost:${PORT}                   ║`);
  console.log('║  💾 数据库:   backend/db.json                          ║');
  console.log('║  📝 注意: Excel解析在前端完成，数据通过API存储         ║');
  console.log('╚════════════════════════════════════════════════════════╝');
  console.log('');
  console.log('[系统日志] 等待前端上传数据...');
  console.log('');
});
