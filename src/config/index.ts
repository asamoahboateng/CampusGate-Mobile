import Constants from 'expo-constants';

interface AppConfig {
  apiUrl: string;
  appEnv: 'development' | 'staging' | 'production';
  isDev: boolean;
  isProd: boolean;
}

const extra = Constants.expoConfig?.extra ?? {};

export const config: AppConfig = {
  apiUrl: extra.apiUrl || 'http://localhost:8000',
  appEnv: extra.appEnv || 'development',
  isDev: extra.appEnv === 'development',
  isProd: extra.appEnv === 'production',
};

export default config;
