import { platform } from '@tauri-apps/plugin-os';

export const currentPlatform = platform();

if (currentPlatform === 'windows') {
    console.log("Running on Windows");
} else if (currentPlatform === 'macos') {
    console.log("Running on macOS");
}