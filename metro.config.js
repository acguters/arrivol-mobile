const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

// Get the default Expo Metro config
const config = getDefaultConfig(__dirname);

// Add the shared package to the watchFolders so Metro can resolve it
config.watchFolders = [
  path.resolve(__dirname, '../shared'),
];

// Configure Metro to resolve the shared package
config.resolver = {
  ...config.resolver,
  nodeModulesPaths: [
    path.resolve(__dirname, 'node_modules'),
    path.resolve(__dirname, '../shared/node_modules'),
  ],
  extraNodeModules: {
    '@arriv/shared': path.resolve(__dirname, '../shared'),
  },
};

module.exports = config;
