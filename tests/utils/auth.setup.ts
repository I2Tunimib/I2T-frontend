import { test } from '@playwright/test';
import { login, getOrCreateDataset } from './setup.utils';

const authFile = 'playwright/.auth/user.json';

test('Login and Dataset Creation', async ({ page }) => {
  const datasetName = 'Dataset_test';
  await login(page, '/', 'test', 'test');
  await getOrCreateDataset(page, datasetName);
  console.log('Dataset "Dataset_test" opened.');

  await page.context().storageState({ path: authFile });
});
