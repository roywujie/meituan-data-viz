const path = require('path');
const fs = require('fs').promises;
const { db } = require('../server');

const getSchemes = async (req, res) => {
  try {
    await db.read();
    const schemes = db.data.schemes.map(s => ({
      id: s.id,
      name: s.name,
      description: s.description,
      file_name: s.file_name,
      file_size: s.file_size,
      created_at: s.created_at,
      updated_at: s.updated_at
    })).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    
    res.json({ success: true, data: schemes });
  } catch (error) {
    console.error('获取方案列表错误:', error);
    res.status(500).json({ error: '获取方案列表失败' });
  }
};

const saveScheme = async (req, res) => {
  try {
    const { name, description, filePath, fileName, fileSize, config } = req.body;
    
    if (!name || !filePath || !fileName) {
      return res.status(400).json({ error: '缺少必要参数' });
    }

    const id = require('uuid').v4();
    const now = new Date().toISOString();
    
    await db.read();
    db.data.schemes.push({
      id,
      name,
      description: description || '',
      file_path: filePath,
      file_name: fileName,
      file_size: fileSize || 0,
      config: JSON.stringify(config || {}),
      created_at: now,
      updated_at: now
    });
    await db.write();
    
    res.json({ 
      success: true, 
      data: { 
        id, 
        name, 
        description,
        file_name: fileName,
        file_size: fileSize,
        created_at: now
      } 
    });
    
  } catch (error) {
    console.error('保存方案错误:', error);
    res.status(500).json({ error: '保存方案失败' });
  }
};

const getSchemeById = async (req, res) => {
  try {
    const { id } = req.params;
    
    await db.read();
    const scheme = db.data.schemes.find(s => s.id === id);
    
    if (!scheme) {
      return res.status(404).json({ error: '方案不存在' });
    }
    
    scheme.config = JSON.parse(scheme.config || '{}');
    
    res.json({ success: true, data: scheme });
    
  } catch (error) {
    console.error('获取方案详情错误:', error);
    res.status(500).json({ error: '获取方案详情失败' });
  }
};

const deleteScheme = async (req, res) => {
  try {
    const { id } = req.params;
    
    await db.read();
    const schemeIndex = db.data.schemes.findIndex(s => s.id === id);
    
    if (schemeIndex === -1) {
      return res.status(404).json({ error: '方案不存在' });
    }
    
    const scheme = db.data.schemes[schemeIndex];
    const filePath = path.join(__dirname, '..', 'uploads', scheme.file_path);
    
    try {
      await fs.unlink(filePath);
    } catch (e) {
      console.warn('删除文件失败:', e.message);
    }
    
    db.data.schemes.splice(schemeIndex, 1);
    await db.write();
    
    res.json({ success: true, message: '方案已删除' });
    
  } catch (error) {
    console.error('删除方案错误:', error);
    res.status(500).json({ error: '删除方案失败' });
  }
};

module.exports = { getSchemes, saveScheme, getSchemeById, deleteScheme };
