import { test, expect } from '@playwright/test';
import { getOrCreateTable, openTestDataset } from '../utils/setup.utils';
import { addMetadata, confirmPropagate, metadataDialog, selectMetadata } from "../utils/reconciliation.utils";
import { TEST_CONFIG } from '../test.config';

const { baseDirectory, datasetName } = TEST_CONFIG;

test.beforeEach(async ({ page }) => {
  test.skip(!baseDirectory, 'Please configure TEST_BASE_DIRECTORY in .env');
  const filePath = `${baseDirectory}/table_entityRevision.json`;
  const tableName = 'table_entityRevision';

  await openTestDataset(page, datasetName);
  console.log('Dataset "Dataset_test" opened.');
  await getOrCreateTable(page, tableName, filePath);
  await page.getByRole('link', { name: tableName }).click();
  const tableNameInput = page.getByLabel('Table name');
  await expect(tableNameInput).toBeVisible();
  await expect(tableNameInput).toHaveValue(tableName);
  console.log('Table opened.');
});

test('Entity Matching Revision - Selection', async ({ page }) => {
  await metadataDialog(page, 'Liverpool');
  console.log('Manage Metadata for "Liverpool" Cell opened.');

  await selectMetadata(page, 'Liverpool', ['association football club'], 'wd', 'Q1130849', 'association football club in Liverpool, England');
  await confirmPropagate(page, 'Liverpool');
  console.log('Cell reconciled successfully by selection.');
});

test('Entity Matching Revision - Addition', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await metadataDialog(page, 'Arsenal');
  console.log('Manage Metadata for "Arsenal" Cell opened.');

  await addMetadata(page, 'Arsenal', 'wd (Wikidata)', 'Q9617', 'Arsenal F.C.', 'association football club in London, England');
  console.log('Correct metadata added.');

  await confirmPropagate(page, 'Arsenal');
  console.log('Cell reconciled successfully by addition.');
});
