const path = require('path');
const CompressionPlugin = require('compression-webpack-plugin');

module.exports = {
  entry: {
    app: './src/app.js',
  },
  output: {
    path: path.resolve(__dirname, 'build'),
    publicPath: '/build/',
    filename: 'app.bundle.js',
  },
  module: {
    rules: [
      {
        test: /\.js$/,
        // src/builds holds the prebuilt ammo.js physics engine
        exclude: [/node_modules/, path.resolve(__dirname, 'src/builds')],
        loader: 'babel-loader',
        options: {
          presets: ['@babel/preset-env'],
        },
      },
      // Shaders
      {
        test: /\.(glsl|vs|fs|vert|frag)$/,
        exclude: /node_modules/,
        type: 'asset/source',
      },
    ],
  },
  resolve: {
    // ammo.js only needs these when running in Node
    fallback: { fs: false, path: false },
  },
  plugins: [new CompressionPlugin()],
  devServer: {
    static: {
      directory: __dirname,
      watch: {
        ignored: ['**/node_modules/**', '**/.git/**', '**/build/**', '**/public/**'],
      },
    },
    // Local only. To test from another device: npm run dev -- --host 0.0.0.0
    host: 'localhost',
    port: 8080,
    open: true,
    hot: true,
  },
};
