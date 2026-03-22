import { runtimeConfig } from './runtime-config';

export const firebaseConfig = {
  apiKey: runtimeConfig.firebase.apiKey,
  authDomain: runtimeConfig.firebase.authDomain,
  projectId: runtimeConfig.firebase.projectId,
  storageBucket: runtimeConfig.firebase.storageBucket,
  messagingSenderId: runtimeConfig.firebase.messagingSenderId,
  appId: runtimeConfig.firebase.appId,
};
