export const TEST_CONFIG = {
  baseDirectory: process.env.TEST_BASE_DIRECTORY,
  urlLocal: '/',
  urlChronos: 'http://vm.chronos.disco.unimib.it:3001/',
  urlOpenrefine: 'http://127.0.0.1:3333/#create-project',
  datasetName: 'Dataset_test',
  tableName: 'table_sample',
  admin: {
    username: process.env.TEST_USERNAME,
    password: process.env.TEST_PASSWORD,
  },
  chronos: {
    username: process.env.TEST_CHRONOS_USERNAME || '',
    password: process.env.TEST_CHRONOS_PASSWORD || '',
  },
  viewer: {
    username: process.env.TEST_VIEWER_USER,
    email: process.env.TEST_VIEWER_USER,
    password: process.env.TEST_VIEWER_PASS,
  },
  editor: {
    username: process.env.TEST_EDITOR_USER,
    email: process.env.TEST_EDITOR_USER,
    password: process.env.TEST_EDITOR_PASS,
  },
};
