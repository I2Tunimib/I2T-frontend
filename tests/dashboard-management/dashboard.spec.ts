import { test, expect } from '@playwright/test';
import { getOrCreateTable, login, openDataset } from "../utils/setup.utils";
import { getComponents } from "../utils/components.utils";
import { TEST_CONFIG } from '../test.config';

const { baseDirectory, urlLocal, admin } = TEST_CONFIG;
const filePath = `${baseDirectory}/table_fullTableAnnotation.json`;

test.beforeEach(async ({ page }) => {
  test.setTimeout(120000);
  test.skip(!baseDirectory || !admin.username || !admin.password, 'Please configure TEST_BASE_DIRECTORY, TEST_USERNAME and TEST_PASSWORD in .env');
  await login(page, urlLocal, admin.username, admin.password);
});

test('Create dataset & Upload table', async ({ page }) => {
  test.setTimeout(120000);
  const timestamp = new Date().getTime();
  const datasetName = `Test_${timestamp}`;
  const tableName = 'table_sample';
  const ui = getComponents(page);

  //Create dataset
  await ui.datasetBtn.click();
  await expect(page.getByRole('heading', { name: 'Add dataset' })).toBeVisible();
  await page.getByLabel('Dataset name').fill(datasetName);
  await ui.confirmBtn.click();

  //Open dataset
  await openDataset(page, datasetName);
  console.log('Dataset created.');

  //Upload table
  await ui.tableBtn.click();
  await expect(page.getByRole('heading', { name: 'Add table' })).toBeVisible();

  //File path
  const fileChooserPromise = page.waitForEvent('filechooser');
  await ui.fileBtn.click();
  const fileChooser = await fileChooserPromise;
  await fileChooser.setFiles(filePath);
  await expect(ui.confirmBtn).toBeVisible();
  await ui.confirmBtn.click();

  //Open table
  await getOrCreateTable(page, tableName, filePath);
  await page.getByRole('link', { name: tableName }).click();
  const tableNameInput = page.getByLabel('Table name');
  await expect(tableNameInput).toBeVisible();
  await expect(tableNameInput).toHaveValue(tableName);
  console.log('Table uploaded successfully.');
});

test('Create dataset with same name (Auto-rename check)', async ({ page }) => {
  test.setTimeout(120000);
  const baseName = 'DatasetTest';
  const expectedRename = 'DatasetTest_1';
  const ui = getComponents(page);

  //Create first dataset
  await ui.datasetBtn.click();
  await expect(page.getByRole('heading', { name: 'Add dataset' })).toBeVisible();
  await page.getByLabel('Dataset name').fill(baseName);
  await ui.confirmBtn.click();
  await expect(page.getByText(baseName)).toBeVisible();

  //Create second dataset with same name
  await ui.datasetBtn.click();
  await page.getByLabel('Dataset name').fill(baseName);
  await ui.confirmBtn.click();

  //Auto-rename dataset
  await expect(page.getByText(expectedRename)).toBeVisible();
  console.log('Dataset automatically renamed successfully.');
});

test('Upload table with same name (Auto-rename check)', async ({ page }) => {
  test.setTimeout(120000);
  const datasetName = 'DatasetTest';
  const baseName = 'table_sample';
  const expectedRename = 'table_sample_1';
  const ui = getComponents(page);

  //Dataset opened
  await page.getByRole('link', { name: datasetName, exact: true }).click();
  console.log('Dataset opened.');

  //Upload first table
  await ui.tableBtn.click();
  await expect(page.getByRole('heading', { name: 'Add table' })).toBeVisible();
  const fileChooserPromise = page.waitForEvent('filechooser');
  await ui.fileBtn.click();
  const fileChooser = await fileChooserPromise;
  await fileChooser.setFiles(filePath);
  await ui.confirmBtn.click();
  await expect(page.getByText(baseName)).toBeVisible();

  //Upload second table with same name
  await ui.tableBtn.click();
  await expect(page.getByRole('heading', { name: 'Add table' })).toBeVisible();
  await ui.fileBtn.click();
  await fileChooser.setFiles(filePath);
  await ui.confirmBtn.click();

  //Auto-rename table
  await expect(page.getByText(expectedRename)).toBeVisible();
  console.log('Table automatically renamed successfully.');
});
