
# SignalApp (Expo demo)

This is a minimal Expo demo for a buy/sell signal app using mock OHLC data.
Files included:
- App.js
- signalEngine.js
- mockData.js
- apiProxy.js (Node proxy example for live data)
- package.json

## Quick start (Expo)
1. Install Node.js and Expo CLI:
   npm i -g expo-cli
2. Install deps:
   npm install
3. Run:
   npm start
4. Open in Expo Go on Android/iOS

## Live data
Deploy `apiProxy.js` separately (eg. Render/Heroku) and update App.js to fetch from your proxy.
