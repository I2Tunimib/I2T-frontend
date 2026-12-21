import { test, expect } from '@playwright/test';
import { getOrCreateTable, openTestDataset } from '../utils/setup.utils';
import {
  reconcilerConfig,
  reconciliationDialog,
  metadataDialog,
  addMetadata,
  confirmPropagate
} from "../utils/reconciliation.utils";
import { TEST_CONFIG } from '../test.config';

const { baseDirectory, datasetName } = TEST_CONFIG;
const filePath = `${baseDirectory}/table_sample.csv`;

test.beforeEach(async ({ page }) => {
  test.skip(!baseDirectory, 'Please configure TEST_BASE_DIRECTORY in .env');
  const tableName = 'table_task_1';
  await openTestDataset(page, datasetName);
  console.log('Dataset "Dataset_test" opened.');
  await getOrCreateTable(page, tableName, filePath);
  await page.getByRole('link', { name: tableName }).click();
  const tableNameInput = page.getByLabel('Table name');
  await expect(tableNameInput).toBeVisible();
  await expect(tableNameInput).toHaveValue(tableName);
  console.log('Table opened.');
});

test('Reconcile and Revision', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);

  await test.step('Reconcile Football Club Column', async () => {
    test.setTimeout(120000);

    await reconciliationDialog(page, 'Football Club', 'Wikidata', 'Linking: Wikidata (Alligator)');
    await reconcilerConfig(page, ['Manager', 'Team Captain']);
    await expect(page.getByText('Learn more about annotation')).toBeVisible({ timeout: 100000 });
    console.log('Column reconciled successfully with Linking: Wikidata (Alligator) reconciler.');
  });

  await test.step('Manual Reconciliation Arsenal Cell', async () => {
    await metadataDialog(page, 'Arsenal');
    console.log('Manage Metadata for "Arsenal" Cell opened.');

    await addMetadata(page, 'Arsenal', 'wd (Wikidata)', 'Q9617', 'Arsenal F.C.', 'association football club in London, England');
    console.log('Correct metadata added.');

    await confirmPropagate(page, 'Arsenal');
    console.log('Cell reconciled successfully by addition.');
  });

  await test.step('Manual Reconciliation Chelsea Cell', async () => {
    await metadataDialog(page, 'Chelsea');
    console.log('Manage Metadata for "Chelsea" Cell opened.');

    await addMetadata(page, 'Chelsea', 'wd (Wikidata)', 'Q9616', 'Chelsea F.C.', 'association football club in London, England');
    console.log('Correct metadata added.');

    await confirmPropagate(page, 'Chelsea');
    console.log('Cell reconciled successfully by addition.');
  });

  await test.step('Manual Reconciliation Liverpool Cell', async () => {
    await metadataDialog(page, 'Liverpool');
    console.log('Manage Metadata for "Liverpool" Cell opened.');

    await addMetadata(page, 'Chelsea', 'wd (Wikidata)', 'Q1130849', 'Liverpool F.C.', 'association football club in Liverpool, England');
    console.log('Correct metadata added.');

    await confirmPropagate(page, 'Liverpool');
    console.log('Cell reconciled successfully by addition.');
  });
});
