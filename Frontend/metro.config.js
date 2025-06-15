const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add resolver configuration for Node.js modules
config.resolver.alias = {
  ...config.resolver.alias,
  'crypto': 'expo-crypto',
  'stream': 'readable-stream',
  'url': 'react-native-url-polyfill',
};

// Configure platform extensions
config.resolver.platforms = ['web', 'native', 'ios', 'android'];

// Polyfill Node.js modules for web
config.resolver.resolverMainFields = ['react-native', 'browser', 'main'];

module.exports = config;