/**
 * @format
 */

import {AppRegistry} from 'react-native';
import App from './App';
import {name as appName} from './app.json';
//import MyHeadlessTask from './src/task/backgroundTask';
import { initializeApp } from "firebase/app";

// const MyHeadlessTask = async (data) => { 
//   };
const firebaseConfig = {
    apiKey: "AIzaSyBV2JEjsBkig7dRxz-O-xnC5RPqqH1Rogg",
    authDomain: "jeasuns.firebaseapp.com",
    databaseURL: "https://jeasuns-default-rtdb.firebaseio.com",
    projectId: "jeasuns",
    storageBucket: "jeasuns.firebasestorage.app",
    messagingSenderId: "681956615573",
    appId: "1:681956615573:web:cc5ec2c2f6c224554f829c",
    measurementId: "G-JZMD0L9YSG"
  };
  const app = initializeApp(firebaseConfig);

  //aruezra@jeasuns.com
  // const firebaseConfig = {
  //   apiKey: "AIzaSyAnFOpcXgqngCCpkG9qIplR_ea0NESmXKA",
  //   authDomain: "chatapp-a086f.firebaseapp.com",
  //   databaseURL: "https://chatapp-a086f-default-rtdb.firebaseio.com",
  //   projectId: "chatapp-a086f",
  //   storageBucket: "chatapp-a086f.firebasestorage.app",
  //   messagingSenderId: "882037304837",
  //   appId: "1:882037304837:web:1fd16fd6ab6a462600766c",
  //   measurementId: "G-XG2C879FQ3"
  // };
AppRegistry.registerComponent(appName, () => App);
//AppRegistry.registerHeadlessTask('MyHeadlessTask', () => MyHeadlessTask);
