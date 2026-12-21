import { test } from '@playwright/test';
import { login, getOrCreateDataset } from './setup.utils';
import { TEST_CONFIG } from '../test.config';

const authFile = 'playwright/.auth/user.json';

test('Login and Dataset Creation', async ({ page }) => {
  const { urlLocal, admin, datasetName } = TEST_CONFIG;
  test.skip(!admin.username || !admin.password, 'Please configure TEST_USERNAME and TEST_PASSWORD in .env');
  await login(page, urlLocal, admin.username, admin.password);
  await getOrCreateDataset(page, datasetName);
  console.log('Dataset "Dataset_test" opened.');

  await page.context().storageState({ path: authFile });
});
