// 测试Worker线程的Excel解析
const { Worker } = require('worker_threads');
const path = require('path');

const testFile = path.join(__dirname, 'test_data.csv');

function testWorker() {
  return new Promise((resolve, reject) => {
    const workerCode = `
      const { parentPort } = require('worker_threads');
      const XLSX = require('xlsx');
      
      parentPort.on('message', async (filePath) => {
        try {
          const workbook = XLSX.readFile(filePath);
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          
          const data = XLSX.utils.sheet_to_json(worksheet, {
            header: 1,
            defval: ''
          });
          
          parentPort.postMessage({ success: true, data });
        } catch (error) {
          parentPort.postMessage({ success: false, error: error.message });
        }
      });
    `;
    
    const worker = new Worker(workerCode, { eval: true });
    
    worker.on('message', (result) => {
      worker.terminate();
      if (result.success) {
        console.log('✅ Worker解析成功！');
        console.log(`数据行数: ${result.data.length}`);
        resolve(result.data);
      } else {
        console.error('❌ Worker解析失败:', result.error);
        reject(new Error(result.error));
      }
    });
    
    worker.on('error', (error) => {
      worker.terminate();
      console.error('❌ Worker错误:', error);
      reject(error);
    });
    
    worker.postMessage(testFile);
    
    setTimeout(() => {
      worker.terminate();
      reject(new Error('超时'));
    }, 10000);
  });
}

testWorker()
  .then(data => {
    console.log('测试通过！');
    process.exit(0);
  })
  .catch(err => {
    console.error('测试失败:', err);
    process.exit(1);
  });
