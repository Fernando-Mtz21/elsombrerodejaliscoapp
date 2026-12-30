export const environment: {
  apiBaseUrl: string;
  signalRUrl: string;
  pushEnabled: boolean;
} = {
  apiBaseUrl: 'https://elsombrerodejalisco.com',
  signalRUrl: '',
  // Requires android/app/google-services.json: without it, registering crashes the Android app.
  pushEnabled: false,
};
