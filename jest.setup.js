jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// React 19 / Testing Library act environment for timer-driven updates.
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
