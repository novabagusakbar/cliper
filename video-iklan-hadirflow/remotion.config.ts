import { Config } from "@remotion/cli/config";

// Pengaturan render: H.264, kualitas tinggi, 30 fps (diatur di komposisi).
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setCodec("h264");
Config.setCrf(16);
Config.setPixelFormat("yuv420p");
Config.setAudioCodec("aac");
Config.setAudioBitrate("256k");
Config.setConcurrency(4);
Config.setChromiumOpenGlRenderer("swangle");
// Pakai Chromium yang sudah terpasang jika ada (lingkungan tanpa unduhan browser)
if (process.env.REMOTION_BROWSER) {
  Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
}
