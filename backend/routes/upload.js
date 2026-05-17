const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const XLSX = require('xlsx');
const { v4: uuidv4 } = require('uuid');

const uploadsDir = path.join(__dirname, '..', 'uploads');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (['.xlsx', '.xls', '.csv'].includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('只支持 Excel 文件 (.xlsx, .xls) 和 CSV 文件 (.csv)'));
    }
  }
});

const encodeFilename = (filename) => {
  try {
    return decodeURIComponent(escape(filename));
  } catch (e) {
    return filename;
  }
};

// 直接解析Excel文件 - 简单可靠
const parseExcelFile = (filePath) => {
  return new Promise((resolve, reject) => {
    try {
      console.log('开始解析文件:', filePath);
      const workbook = XLSX.readFile(filePath);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      
      const data = XLSX.utils.sheet_to_json(worksheet, {
        header: 1,
        defval: ''
      });
      
      console.log('解析完成，数据行数:', data.length);
      resolve(data);
    } catch (error) {
      console.error('解析错误:', error);
      reject(error);
    }
  });
};

const uploadHandler = [
  upload.single('file'),
  async (req, res) => {
    let uploadedFilePath = null;
    
    try {
      if (!req.file) {
        return res.status(400).json({ error: '没有上传文件' });
      }

      uploadedFilePath = req.file.path;
      const fileName = encodeFilename(req.file.originalname);
      
      console.log('收到文件:', fileName);

      // 直接解析文件
      const excelData = await parseExcelFile(uploadedFilePath);

      if (excelData.length === 0) {
        await fs.unlink(uploadedFilePath);
        return res.status(400).json({ error: 'Excel 文件为空或格式错误' });
      }

      if (excelData.length > 20001) {
        await fs.unlink(uploadedFilePath);
        return res.status(400).json({ error: 'Excel 数据超过 20000 行限制' });
      }

      const headers = excelData[0] || [];
      const rows = excelData.slice(1) || [];

      console.log('返回结果 - 行数:', rows.length, '列数:', headers.length);

      res.json({
        success: true,
        data: {
          fileName,
          filePath: path.basename(uploadedFilePath),
          fileSize: req.file.size,
          headers,
          rows,
          totalRows: rows.length
        }
      });

    } catch (error) {
      console.error('上传处理错误:', error);
      if (uploadedFilePath) {
        try {
          await fs.unlink(uploadedFilePath);
        } catch (e) {
          console.error('删除临时文件失败:', e);
        }
      }
      res.status(500).json({ error: error.message || '文件处理失败' });
    }
  }
];

module.exports = { uploadHandler };
