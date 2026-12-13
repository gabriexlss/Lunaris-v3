// vitest.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        fileParallelism: false,
        maxWorkers: 1,
        sequence: {
            concurrent: false,
            shuffle: false,
        },
        // deixa com 15s de tempo de espera maximo pro banco de dados responder
        testTimeout: 15000,
    },
});