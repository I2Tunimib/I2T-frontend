import { test, expect } from '@playwright/test';
import { getOrCreateTable, openTestDataset } from '../utils/setup.utils';
import { getComponents } from "../utils/components.utils";
import { TEST_CONFIG } from '../test.config';

const { baseDirectory, datasetName } = TEST_CONFIG;
const filePath = `${baseDirectory}/table_fullTableAnnotation.json`;

test.beforeEach(async ({ page }) => {
  test.skip(!baseDirectory, 'Please configure TEST_BASE_DIRECTORY in .env');

  await openTestDataset(page, datasetName);
  console.log(`Dataset "${datasetName}" opened.`);
});

test('Table View', async ({ page }) => {
  test.setTimeout(120000);
  const tableName = 'table_view';

  await getOrCreateTable(page, tableName, filePath);
  await page.getByRole('link', { name: tableName }).click();
  const tableNameInput = page.getByLabel('Table name');
  await expect(tableNameInput).toBeVisible();
  await expect(tableNameInput).toHaveValue(tableName);
  console.log('Table opened successfully in Table view.');
});

test('Raw JSON View', async ({ page }) => {
  test.setTimeout(120000);
  const ui = getComponents(page);
  const tableName = 'table_view';

  await getOrCreateTable(page, tableName, filePath);
  await page.getByRole('link', { name: tableName }).click();
  const tableNameInput = page.getByLabel('Table name');
  await expect(tableNameInput).toBeVisible();
  await expect(tableNameInput).toHaveValue(tableName);
  console.log('Table opened.');

  //Open JSON View
  await ui.centeredBtn.click();
  await expect(page.getByText('th0')).toBeVisible();
  console.log('Switched successfully to Raw JSON view.');
});

test('Graph View', async ({ page }) => {
  test.setTimeout(120000);
  const ui = getComponents(page);
  const tableName = 'table_view';

  await getOrCreateTable(page, tableName, filePath);
  await page.getByRole('link', { name: tableName }).click();
  const tableNameInput = page.getByLabel('Table name');
  await expect(tableNameInput).toBeVisible();
  await expect(tableNameInput).toHaveValue(tableName);
  console.log('Table opened.');

  //Open Graph View
  await ui.rightAlignedBtn.click();
  await expect(page.getByRole('heading', { name: 'Graph Info' })).toBeVisible();
  await expect(page.locator('canvas')).toBeVisible();
  console.log('Switched successfully to Graph view.');
});
