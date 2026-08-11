function run_math(how_much) {
    for(var i = 0; i < how_much; i += 1) {
        let a = 50 ** 10;
        // Add more work
        for(let j = 0; j < 100; j++) {
            Math.sqrt(a);
        }
    }
}

self.onmessage = (event) => {
    const { batch_size, worker_amount } = event.data;
    run_math(batch_size / worker_amount);
    self.postMessage({ done: true });
};