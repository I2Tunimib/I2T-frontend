import { test } from '@playwright/test';
import { login, loginChronos } from '../utils/setup.utils';
import { TEST_CONFIG } from '../test.config';

test('Authentication Local', async ({ page }) => {
  const { admin } = TEST_CONFIG;
  test.skip(!admin.username || !admin.password, 'Please configure TEST_USERNAME and TEST_PASSWORD in .env');
  await login(page);
  console.log('Login successfully in local.');
});

test('Authentication Chronos', async ({ page }) => {
  const { chronos } = TEST_CONFIG;
  test.skip(!chronos.username || !chronos.password, 'Please configure TEST_CHRONOS_USERNAME and TEST_CHRONOS_PASSWORD in .env');
  await loginChronos(page);
  console.log('Login successfully in chronos.');
});
