import { test, expect } from '@playwright/test';
import { getOrCreateDataset, getOrCreateTable, login } from "../utils/setup.utils";
import { getComponents } from "../utils/components.utils";
import { TEST_CONFIG } from '../test.config';

const { baseDirectory, urlLocal, datasetName, tableName, admin } = TEST_CONFIG;
const filePath = `${baseDirectory}/table_fullTableAnnotation.json`;

test.beforeEach(async ({ page }) => {
  test.setTimeout(120000);
  test.skip(
    !baseDirectory || !admin.username || !admin.password,
    'Please configure TEST_BASE_DIRECTORY, TEST_USERNAME and TEST_PASSWORD in .env',
  );

  await login(page, urlLocal, admin.username, admin.password);
  await getOrCreateDataset(page, datasetName);
  await expect(page.getByRole('heading', { name: datasetName })).toBeVisible();
  console.log('Dataset opened.');
  await getOrCreateTable(page, tableName, filePath);
  await page.getByRole('link', { name: tableName }).click();
  const tableNameInput = page.getByLabel('Table name');
  await expect(tableNameInput).toBeVisible();
  await expect(tableNameInput).toHaveValue(tableName);
  console.log('Table opened.');
  await page.getByRole('link').filter({ hasText: /^$/ }).click();
  await page.locator('ol').getByRole('button').click();
});

test('Raw/List view all/selected datasets', async ({ page }) => {
  test.setTimeout(120000);
  const ui = getComponents(page);

  await ui.rawViewBtn.click();
  const element = page.getByText(`name: "${datasetName}"`).first();
  await element.scrollIntoViewIfNeeded();
  await expect(element).toBeVisible();
  await ui.listViewBtn.click();
  await expect(page.getByText(datasetName, { exact: true })).toBeVisible();

  await ui.selectDatasetBtn(datasetName).click();
  await ui.rawViewBtn.click();
  await expect(element).toBeVisible();
  console.log('All dataset views successfully work.');
});

test('Raw/Grid/List view all/selected tables', async ({ page }) => {
  test.setTimeout(120000);
  const ui = getComponents(page);

  await page.getByRole('link', { name: datasetName, exact: true }).click();
  await ui.rawViewBtn.click();
  const element = page.getByText(`name: "${tableName}"`).first();
  await element.scrollIntoViewIfNeeded();
  await expect(element).toBeVisible();
  await ui.gridViewBtn.click();
  await expect(page.getByRole('link', { name: new RegExp(`^${tableName}\\b`) })).toBeVisible();
  await ui.listViewBtn.click();
  await expect(page.getByText(tableName, { exact: true })).toBeVisible();

  await ui.selectTableBtn(tableName).click();
  await ui.rawViewBtn.click();
  await expect(element).toBeVisible();
  await ui.gridViewBtn.click();
  await expect(page.getByRole('link', { name: new RegExp(`^${tableName}\\b`) })).toBeVisible();
  console.log('All table views successfully work.');
});

test('Renaming dataset', async ({ page }) => {
  test.setTimeout(120000);
  const newName = 'DatasetTest_renamed';

  const dataset = page.getByRole('link', { name: tableName, exact: true }).first();
  await dataset.scrollIntoViewIfNeeded();
  await expect(dataset).toBeVisible();

  await page.getByRole('link', { name: tableName, exact: true }).click({ button: 'right' });
  await page.getByRole('menuitem', { name: 'Rename' }).click();
  await page.getByLabel('Dataset name').click();
  await page.getByLabel('Dataset name').fill(newName);
  await page.getByRole('textbox', { name: 'Dataset name', exact: true }).press('Enter');
  await expect(page.getByRole('link', { name: new RegExp(`^${newName}\\b`) })).toBeVisible();
  console.log('Dataset renamed successfully.');
});

test('Renaming table', async ({ page }) => {
  test.setTimeout(120000);
  const newName = 'table_renamed';

  const dataset = page.getByRole('link', { name: datasetName, exact: true }).first();
  await dataset.scrollIntoViewIfNeeded();
  await expect(dataset).toBeVisible();
  await page.getByRole('link', { name: datasetName, exact: true }).click();

  const table = page.getByRole('link', { name: tableName, exact: true }).first();
  await table.scrollIntoViewIfNeeded();
  await expect(table).toBeVisible();
  await page.getByRole('link', { name: tableName, exact: true }).click({ button: 'right' });
  await page.getByRole('menuitem', { name: 'Rename' }).click();
  await page.getByLabel('Table name').click();
  await page.getByLabel('Table name').fill(newName);
  await page.getByRole('textbox', { name: 'Table name', exact: true }).press('Enter');
  await expect(page.getByRole('link', { name: new RegExp(`^${newName}\\b`) })).toBeVisible();
  console.log('Table renamed successfully.');
});
