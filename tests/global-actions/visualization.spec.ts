import { test, expect } from '@playwright/test';
import { getOrCreateTable, openTestDataset } from '../utils/setup.utils';
import { getComponents } from "../utils/components.utils";

test.beforeEach(async ({ page }) => {
  const datasetName = 'Dataset_test';

  await openTestDataset(page, datasetName);
  console.log('Dataset "Dataset_test" opened.');
});

test('Table View', async ({ page }) => {
  test.setTimeout(120000);
  // Please provide your local base directory path below
  const baseDirectory = 'FILE_PATH';
  const filePath = `${baseDirectory}/Drive condivisi/SemT project (shared)/Test_Tables/Test interface/table_fullTableAnnotation.json`;
  const tableName = 'table_view';

  await getOrCreateTable(page, tableName, filePath);
  const tableNameInput = page.getByLabel('Table name');
  await expect(tableNameInput).toBeVisible();
  await expect(tableNameInput).toHaveValue(tableName);
  console.log('Table opened in Table view.');
});

test('Raw JSON View', async ({ page }) => {
  test.setTimeout(120000);
  const ui = getComponents(page);
  // Please provide your local base directory path below
  const baseDirectory = 'FILE_PATH';
  const filePath = `${baseDirectory}/Drive condivisi/SemT project (shared)/Test_Tables/Test interface/table_fullTableAnnotation.json`;
  const tableName = 'table_view';

  await getOrCreateTable(page, tableName, filePath);
  const tableNameInput = page.getByLabel('Table name');
  await expect(tableNameInput).toBeVisible();
  await expect(tableNameInput).toHaveValue(tableName);
  console.log('Table opened.');

  //Open JSON View
  await ui.centeredBtn.click();
  await expect(page.getByText('th0')).toBeVisible();
  console.log('Switched to Raw JSON view.');
});

test('Graph View', async ({ page }) => {
  test.setTimeout(120000);
  const ui = getComponents(page);
  // Please provide your local base directory path below
  const baseDirectory = 'FILE_PATH';
  const filePath = `${baseDirectory}/Drive condivisi/SemT project (shared)/Test_Tables/Test interface/table_fullTableAnnotation.json`;
  const tableName = 'table_view';

  await getOrCreateTable(page, tableName, filePath);
  const tableNameInput = page.getByLabel('Table name');
  await expect(tableNameInput).toBeVisible();
  await expect(tableNameInput).toHaveValue(tableName);
  console.log('Table opened.');

  //Open Graph View
  await ui.rightAlignedBtn.click();
  await expect(page.getByRole('heading', { name: 'Graph Info' })).toBeVisible();
  await expect(page.locator('canvas')).toBeVisible();
  console.log('Switched to Graph view.');
});
