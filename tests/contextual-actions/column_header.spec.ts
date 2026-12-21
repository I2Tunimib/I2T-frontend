import { test, expect } from '@playwright/test';
import { openTestDataset, getOrCreateTable } from '../utils/setup.utils';
import { getComponents } from '../utils/components.utils';
import { TEST_CONFIG } from '../test.config';

test.beforeEach(async ({ page }) => {
  const { baseDirectory, datasetName } = TEST_CONFIG;
  test.skip(!baseDirectory, 'Please configure TEST_BASE_DIRECTORY in .env');
  const filePath = `${baseDirectory}/table_fullTableAnnotation.json`;
  const tableName = 'table_columnHeader';

  await openTestDataset(page, datasetName);
  await expect(page.getByRole('heading', { name: datasetName })).toBeVisible();
  console.log('Dataset "Dataset_test" opened.');
  await getOrCreateTable(page, tableName, filePath);
  await page.getByRole('link', { name: tableName }).click();
  const tableNameInput = page.getByLabel('Table name');
  await expect(tableNameInput).toBeVisible();
  await expect(tableNameInput).toHaveValue(tableName);
  console.log('Table opened.');
});

test('Pin Column', async ({ page }) => {
  const ui = getComponents(page);

  await ui.pinColumn('Manager', false);
  await expect(page.getByRole('columnheader').nth(1)).toContainText('Manager');
  console.log('Column pinned successfully.');

  await ui.unpinColumn('Manager', false);
  await expect(page.getByRole('columnheader').nth(1)).toContainText('Football Club');
  console.log('Column unpinned successfully.');
});

test('Sort Alphabetical', async ({ page }) => {
  const columnSupplier = page.getByRole('columnheader', { name: 'Supplier' });
  const sortBtn = columnSupplier.getByLabel('sort-alphabetical');
  const ui = getComponents(page);

  await columnSupplier.scrollIntoViewIfNeeded();
  await columnSupplier.hover();
  await sortBtn.hover();
  await expect(page.getByRole('tooltip', { name: 'Sort A → Z' })).toBeVisible();
  await sortBtn.click();
  await sortBtn.hover();
  await expect(page.getByRole('tooltip', { name: 'Sort Z → A' })).toBeVisible();
  await expect(ui.cell('Adidas')).toBeVisible();
  console.log('Values sorted A->Z successfully.');

  await columnSupplier.hover();
  await sortBtn.click();
  await sortBtn.hover();
  await expect(page.getByRole('tooltip', { name: 'Reset order' })).toBeVisible();
  await expect(ui.cell('Under Armour')).toBeVisible();
  console.log('Values sorted Z->A successfully.');

  await columnSupplier.hover();
  await sortBtn.click();
  await sortBtn.hover();
  await expect(page.getByRole('tooltip', { name: 'Sort A → Z' })).toBeVisible();
  await expect(ui.cell('Puma')).toBeVisible();
  console.log('Sort resetted successfully.');
});

test('Sort Reconciliation Score', async ({ page }) => {
  const columnSupplier = page.getByRole('columnheader', { name: 'Supplier' });
  const sortBtn = columnSupplier.getByLabel('sort-score');
  const pumaCell = page.getByRole('gridcell', { name: 'Puma' }).first();
  const macronCell = page.getByRole('gridcell', { name: 'Macron' }).first();
  const adidasCell = page.getByRole('gridcell', { name: 'Adidas' }).first();

  await columnSupplier.scrollIntoViewIfNeeded();
  await columnSupplier.hover();
  await sortBtn.hover();
  await expect(page.getByRole('tooltip', { name: 'Sort by score: Low → High' })).toBeVisible();
  await sortBtn.click();
  await sortBtn.hover();
  await expect(page.getByRole('tooltip', { name: 'Sort by score: High → Low' })).toBeVisible();
  await expect(macronCell).toBeVisible();
  console.log('Values sorted green->red successfully.');
  await sortBtn.click();
  await sortBtn.hover();
  await expect(page.getByRole('tooltip', { name: 'Reset order' })).toBeVisible();
  await expect(adidasCell).toBeVisible();
  console.log('Values sorted red->green successfully.');
  await sortBtn.click();
  await sortBtn.hover();
  await expect(page.getByRole('tooltip', { name: 'Sort by score: Low → High' })).toBeVisible();
  await expect(pumaCell).toBeVisible();
  console.log('Sort resetted successfully.');
});

test('Modify Column right-click', async ({ page }) => {
  const ui = getComponents(page);
  await ui.enrichColumn('Supplier', 'Modification');
  console.log('Modification dialog opened successfully.');
});

test('Reconcile Column right-click', async ({ page }) => {
  const ui = getComponents(page);
  await ui.enrichColumn('Supplier', 'Reconciliation');
  console.log('Reconciliation dialog opened successfully.');
});

test('Extend Column right-click', async ({ page }) => {
  const ui = getComponents(page);
  await ui.enrichColumn('Supplier', 'Extension');
  console.log('Extension dialog opened successfully.');
});

test('Pin Column right-click', async ({ page }) => {
  const ui = getComponents(page);

  await ui.pinColumn('Supplier', true);
  await expect(page.getByRole('columnheader').nth(1)).toContainText('Supplier');
  console.log('Column pinned successfully.');

  await ui.unpinColumn('Supplier', true);
  await expect(page.getByRole('columnheader').nth(1)).toContainText('Football Club');
  console.log('Column unpinned successfully.');
});

test('Hide Column right-click', async ({ page }) => {
  const ui = getComponents(page);

  await ui.hideColumn('Supplier');
  console.log('Column hidden successfully.');
});

test('Delete Column right-click', async ({ page }) => {
  const ui = getComponents(page);

  await ui.deleteColumn('Supplier');
  console.log('Column deleted successfully.');
});
