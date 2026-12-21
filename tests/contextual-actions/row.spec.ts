import { test, expect } from '@playwright/test';
import { getOrCreateTable, openTestDataset } from '../utils/setup.utils';
import { getComponents } from "../utils/components.utils";
import { TEST_CONFIG } from "../test.config";

test.beforeEach(async ({ page }) => {
  const { baseDirectory, datasetName } = TEST_CONFIG;
  test.skip(!baseDirectory, 'Please configure TEST_BASE_DIRECTORY in .env');
  const filePath = `${baseDirectory}/table_fullTableAnnotation.json`;
  const tableName = 'table_columnHeader';

  await openTestDataset(page, datasetName);
  console.log('Dataset "Dataset_test" opened.');
  await getOrCreateTable(page, tableName, filePath);
  await page.getByRole('link', { name: tableName }).click();
  const tableNameInput = page.getByLabel('Table name');
  await expect(tableNameInput).toBeVisible();
  await expect(tableNameInput).toHaveValue(tableName);
  console.log('Table opened.');
});

test('Edit right-click', async ({ page }) => {
  const arsenalCell = page.getByRole('gridcell', { name: 'Arsenal' });
  const editCell = page.getByRole('gridcell', { name: 'test' });
  const ui = getComponents(page);

  await arsenalCell.click({ button: 'right' });
  await ui.editBtn.click();

  await page.getByLabel('edit-cell').fill('test');
  await page.keyboard.press('Enter');
  await expect(arsenalCell).not.toBeVisible();
  await expect(editCell).toBeVisible();
  console.log('Cell edited successfully.');
});

test('Reconcile row right-click', async ({ page }) => {
  const arsenalCell = page.getByRole('gridcell', { name: 'Arsenal' });
  const ui = getComponents(page);

  await arsenalCell.click({ button: 'right' });
  await ui.reconcileCellBtn.click();
  await expect(page.getByRole('heading', { name: 'Reconciliation' })).toBeVisible();
  console.log('Reconciliation dialog opened successfully.');
});

test('Manage Metadata row right-click', async ({ page }) => {
  const arsenalCell = page.getByRole('gridcell', { name: 'Arsenal' });
  const ui = getComponents(page);

  await arsenalCell.click({ button: 'right' });
  await ui.manageMetaBtn.click();
  await expect(page.getByRole('heading', { name: 'Arsenal' })).toBeVisible();
  console.log('Metadata dialog opened successfully.');
});

test('Delete row right-click', async ({ page }) => {
  const arsenalCell = page.getByRole('gridcell', { name: 'Arsenal' });
  const ui = getComponents(page);

  await arsenalCell.click({ button: 'right' });
  await ui.deleteRowBtn.click();
  await expect(arsenalCell).not.toBeVisible();
  console.log('Row deleted successfully.');
});

test('Delete column right-click', async ({ page }) => {
  const arsenalCell = page.getByRole('gridcell', { name: 'Arsenal' });
  const columnFootball = page.getByRole('columnheader', { name: 'Football Club' });
  const ui = getComponents(page);

  await arsenalCell.click({ button: 'right' });
  await ui.deleteBtn.click();
  await expect(columnFootball).not.toBeVisible();

  await ui.visibilityBtn.click();
  await expect(page.getByRole('menu')).toBeVisible();
  await expect(columnFootball).not.toBeVisible();
  console.log('Column deleted successfully.');
});
