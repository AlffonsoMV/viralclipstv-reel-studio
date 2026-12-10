import { Config } from '@remotion/cli/config';

// Maximum render throughput (~12x faster than default PNG + SwANGLE!):
// SwiftShader OpenGL + JPEG frame capture + veryfast x264 + quarter-res WebGL2 RTX
Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer('swiftshader');
Config.setX264Preset('veryfast');
Config.setConcurrency(2);
