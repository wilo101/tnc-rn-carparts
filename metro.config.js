const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const path = require('path');

// Optional: NODE_MODULES_DIR lets a build use a node_modules folder outside the project (default: the project's own).
const extra = process.env.NODE_MODULES_DIR ? path.resolve(process.env.NODE_MODULES_DIR) : null;
const config = extra ? { watchFolders: [extra], resolver: { nodeModulesPaths: [extra] } } : {};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
