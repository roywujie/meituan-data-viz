const path = require('path');
const fs = require('fs').promises;

const downloadsDir = path.join(__dirname, '..', 'uploads');

const downloadFile = async (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join(downloadsDir, filename);
    
    await fs.access(filePath);
    
    res.download(filePath);
    
  } catch (error) {
    res.status(404).json({ error: '文件不存在' });
  }
};

const deleteFile = async (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join(downloadsDir, filename);
    
    await fs.unlink(filePath);
    
    res.json({ success: true, message: '文件已删除' });
    
  } catch (error) {
    res.status(404).json({ error: '文件不存在' });
  }
};

module.exports = { downloadFile, deleteFile };
