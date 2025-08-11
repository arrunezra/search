import { getApp } from '@react-native-firebase/app';

// web requires dynamic initialization on web prior to using firebase
import database from '@react-native-firebase/database';


// ...now throughout your app, use firebase APIs normally, for example:
  const firebaseApp = getApp();
 
export const FBDB =   database(firebaseApp)