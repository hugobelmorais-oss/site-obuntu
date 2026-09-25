import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setCodec("h264");
// Qualidade boa para o Instagram (quanto menor, melhor; 18 a 23 é o ideal)
Config.setCrf(20);
