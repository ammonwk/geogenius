import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// https://vite.dev/config/
export default defineConfig(function (_a) {
    var command = _a.command;
    if (command === 'serve') {
        // Return development config with proxy
        return {
            plugins: [react()],
            base: '/',
            server: {
                proxy: {
                    '/api': 'http://localhost:6004',
                }
            }
        };
    }
    else {
        // Return production config without proxy
        return {
            plugins: [react()],
            base: '/',
        };
    }
});
