const { parentPort, workerData } = require('worker_threads');
const XLSX = require('xlsx');
const path = require('path');

parentPort.on('message', async (data) => {
  try {
    const { filePath } = data;
    console.log('Worker开始处理:', filePath);

    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    const result = XLSX.utils.sheet_to_json(worksheet, {
      header: 1,
      defval: ''
    });

    console.log('Worker处理完成，行数:', result.length);
    parentPort.postMessage({ success: true, data: result });
  } catch (error) {
    console.error('Worker错误:', error.message);
    parentPort.postMessage({ success: false, error: error.message });
  }
});
