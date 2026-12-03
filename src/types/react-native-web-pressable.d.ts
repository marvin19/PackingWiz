import 'react-native';

declare module 'react-native' {
  // React Native Web maps dataSet to data-* attributes for DOM focus styling.
  interface ViewProps {
    dataSet?: Record<string, string>;
  }
}