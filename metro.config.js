const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Optional external node_modules directory for existing build environments.
if (process.env.NODE_MODULES_DIR) {
  const extra = path.resolve(process.env.NODE_MODULES_DIR);
  config.watchFolders = [...(config.watchFolders ?? []), extra];
  config.resolver.nodeModulesPaths = [...(config.resolver.nodeModulesPaths ?? []), extra];
}

module.exports = config;
