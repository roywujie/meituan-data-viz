// 测试Worker线程的Excel解析
const { Worker } = require('worker_threads');
const path = require('path');

const workerFile = path.join(__dirname, 'excel-worker.js');
const testFile = path.join(__dirname, '..', 'test_data.csv');

console.log('Worker文件路径:', workerFile);
console.log('测试文件路径:', testFile);

function testWorker() {
  return new Promise((resolve, reject) => {
    const worker = new Worker(workerFile);

    worker.on('message', (result) => {
      worker.terminate();
      if (result.success) {
        console.log('✅ Worker解析成功！');
        console.log(`数据行数: ${result.data.length}`);
        console.log(`表头: ${JSON.stringify(result.data[0])}`);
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

    worker.postMessage({ filePath: testFile });

    setTimeout(() => {
      worker.terminate();
      reject(new Error('超时'));
    }, 10000);
  });
}

testWorker()
  .then(data => {
    console.log('✅ 测试通过！');
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ 测试失败:', err.message);
    process.exit(1);
  });
