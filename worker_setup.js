function chunk_array(arr, amount) {
    let result = [];
    const chunk_size = Math.ceil(arr.length / amount);
    for(let i = 0; i < arr.length; i += chunk_size) {
        let chunk = arr.slice(i, i + chunk_size);
        result.push(chunk);
    }
    return result;
}

function make_workers(root, amount) {
    return Array.from({ length: amount }, () => new Worker(root, { type: "module" }));
}

function run_worker(worker, input) {
    return new Promise((resolve, reject) => {
        worker.onmessage = (event) => {
            resolve(event.data);
        }
        worker.onerror = reject;

        worker.postMessage(input);
    });
}