 module.exports = {
  presets: [
    'module:@react-native/babel-preset', 
  ],
  plugins: [ 
    '@babel/plugin-transform-export-namespace-from',
    'react-native-worklets/plugin'
  ],
  env: {
    production: {
      plugins: ['react-native-worklets/plugin'],
    },
  },
};
