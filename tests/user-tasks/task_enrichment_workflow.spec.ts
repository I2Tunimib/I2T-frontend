import { test, expect } from '@playwright/test';
import { getOrCreateTable, openTestDataset } from '../utils/setup.utils';
import { dateFormatterConfig, modificationDialog } from "../utils/modification.utils";
import { reconciliationDialog, reconcilerConfig } from "../utils/reconciliation.utils";
import { extensionDialog, meteoPropsConfig } from "../utils/extension.utils";
import { saveTable, exportTable } from "../utils/global_actions.utils";
import { TEST_CONFIG } from '../test.config';

const { baseDirectory, datasetName } = TEST_CONFIG;
const filePath = `${baseDirectory}/table_sample.csv`;

test.beforeEach(async ({ page }) => {
  test.skip(!baseDirectory, 'Please configure TEST_BASE_DIRECTORY in .env');
  const tableName = 'table_task_2';
  await openTestDataset(page, datasetName);
  console.log('Dataset "Dataset_test" opened.');
  await getOrCreateTable(page, tableName, filePath);
  await page.getByRole('link', { name: tableName }).click();
  const tableNameInput = page.getByLabel('Table name');
  await expect(tableNameInput).toBeVisible();
  await expect(tableNameInput).toHaveValue(tableName);
  console.log('Table opened.');
});

test('Enrichment Workflow', async ({ page }) => {
  await test.step('Modify Match Date Column', async () => {
    test.setTimeout(120000);
    await modificationDialog(page, 'Match Date', 'Date Formatter');
    await dateFormatterConfig(
      page,
      'Match Date',
      'ISO',
      'Date only (yyyy-MM-dd)',
      false,
      undefined,
      false,
      undefined
    );
    console.log('Column modified successfully with Date Formatter modifier.');
  });

  await test.step('Reconcile Match Location Column', async () => {
    test.setTimeout(120000);
    await reconciliationDialog(page, 'Match Location', 'Geo Coordinates', 'Geocoding: Geo Coordinates (GeoNames)');
    await reconcilerConfig(page, ['Match Country']);
    await expect(page.getByText('Learn more about annotation')).toBeVisible({ timeout: 100000 });
    console.log('Column reconciled successfully with Geocoding: Geo Coordinates (GeoNames) reconciler.');
  });

  await test.step('Extend Match Location Column', async () => {
    test.setTimeout(120000);
    await extensionDialog(page, 'Match Location', 'Meteo Properties (OpenMeteo)');
    await meteoPropsConfig(page, 'Match Location', 'Match Date', 'Daily', ['Number of hours with rain'], false);
    console.log('Table extended successfully with Meteo Properties (OpenMeteo) extender.');
  });

  await test.step('Save and Export', async () => {
    test.setTimeout(120000);

    await saveTable(page);
    console.log('Table saved successfully.');

    await exportTable(page, 'CSV');
    console.log('Table exported successfully.');
  });
});
