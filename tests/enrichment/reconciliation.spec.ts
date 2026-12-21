import { test, expect } from '@playwright/test';
import { login, getOrCreateDataset, getOrCreateTable, openTestDataset } from '../utils/setup.utils';
import { getComponents } from "../utils/components.utils";
import { reconcilerConfig, reconciliationDialog, reconcilerInTableConfig } from "../utils/reconciliation.utils";
import { TEST_CONFIG } from '../test.config';

const { baseDirectory, datasetName, urlChronos, chronos } = TEST_CONFIG;

const sampleCsvPath = `${baseDirectory}/table_sample.csv`;
const inTableLinkingPath = `${baseDirectory}/table_inTableLinking.json`;
const textAnnotationCsvPath = `${baseDirectory}/table_textAnnotation.csv`;

test.describe('Test in local', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!baseDirectory, 'Please configure TEST_BASE_DIRECTORY in .env');
    await openTestDataset(page, datasetName);
    console.log(`Dataset "${datasetName}" opened.`);
  });

  test('Reconcile Linking: Wikidata (Alligator)', async ({ page }) => {
    test.setTimeout(120000);
    const ui = getComponents(page);
    const tableName = 'table_reconcile';
    await getOrCreateTable(page, tableName, sampleCsvPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    /**
     * Open Reconciliation Dialog of a specific column and select a group service, and then a reconciler
     * * @param {import('@playwright/test').Page} page
     * @param {string} columnName
     * @param {string} groupService
     * @param {string} service
     */
    await reconciliationDialog(page, 'Match Country', 'Wikidata', 'Linking: Wikidata (Alligator)');
    /**
     * Configuration of the reconciler
     * * @param {import('@playwright/test').Page} page
     * @param {string[]} additionalColumns
     */
    await reconcilerConfig(page, []);
    await expect(page.getByText('Learn more about annotation')).toBeVisible({ timeout: 10000000 });

    await ui.expandCellBtn.click();
    await expect(page.getByRole('link', { name: 'wd:Q183' }).first()).toBeVisible();
    console.log('Column reconciled successfully with Linking: Wikidata (Alligator) reconciler.');
  });

  test('Reconcile Linking: Wikidata (OpenRefine)', async ({ page }) => {
    test.setTimeout(120000);
    const ui = getComponents(page);
    const tableName = 'table_reconcile';
    await getOrCreateTable(page, tableName, sampleCsvPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await reconciliationDialog(page, 'Match Country', 'Wikidata', 'Linking: Wikidata (OpenRefine)');
    await reconcilerConfig(page, undefined);
    await expect(page.getByText('Learn more about annotation')).toBeVisible({ timeout: 10000000 });

    await ui.expandCellBtn.click();
    await expect(page.getByRole('link', { name: 'wd:Q183' }).first()).toBeVisible();
    console.log('Column reconciled successfully with Linking: Wikidata (OpenRefine) reconciler.');
  });

  test('Reconcile Geocoding: Geo Coordinates (GeoNames)', async ({ page }) => {
    test.setTimeout(120000);
    const ui = getComponents(page);
    const tableName = 'table_reconcile';
    await getOrCreateTable(page, tableName, sampleCsvPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await reconciliationDialog(page, 'Match Location', 'Geo Coordinates', 'Geocoding: Geo Coordinates (GeoNames)');
    await reconcilerConfig(page, ['Match Country']);
    await expect(page.getByText('Learn more about annotation')).toBeVisible({ timeout: 10000000 });
    await expect(page.getByRole('table').getByText('geocodingGeonames')).toBeVisible();

    await ui.expandCellBtn.click();
    await expect(page.getByRole('link', { name: 'geoCoord:48.64683,9.45378' })).toBeVisible();
    console.log('Column reconciled successfully with Geocoding: Geo Coordinates (GeoNames) reconciler.');
  });

  test('Reconcile Linking: GeoNames (GeoNames)', async ({ page }) => {
    test.setTimeout(120000);
    const ui = getComponents(page);
    const tableName = 'table_reconcile';
    await getOrCreateTable(page, tableName, sampleCsvPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await reconciliationDialog(page, 'Match Location', 'GeoNames', 'Linking: GeoNames (GeoNames)');
    await reconcilerConfig(page, ['Match Country']);
    await expect(page.getByText('Learn more about annotation')).toBeVisible({ timeout: 10000000 });
    await expect(page.getByRole('table').getByText('geonames')).toBeVisible();
    console.log('Column "Match Location" reconciled.');

    await ui.expandCellBtn.click();
    await expect(page.getByRole('link', { name: 'geo:2890473' })).toBeVisible();
    console.log('Column reconciled successfully with Linking: GeoNames (GeoNames) reconciler.');
  });

  test('Reconcile Linking: In-Table Linking (Wikidata)', async ({ page }) => {
    test.setTimeout(120000);
    const ui = getComponents(page);
    const tableName = 'table_inTableLinking';
    await getOrCreateTable(page, tableName, inTableLinkingPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await reconciliationDialog(page, 'country', 'In-Table Linking', 'Linking: In-Table Linking');
    /**
     * Configuration of the In-Table reconciler
     * * @param {import('@playwright/test').Page} page
     * @param {string} prefix
     * @param {string} columnName
     */
    await reconcilerInTableConfig(page, 'wd (Wikidata)', 'wikidataId');
    await expect(page.getByText('Learn more about annotation')).toBeVisible({ timeout: 10000000 });
    await expect(page.getByRole('table').getByText('inTableLinker')).toBeVisible();

    await ui.expandCellBtn.click();
    await expect(page.getByRole('link', { name: 'wd:Q2807' }).first()).toBeVisible();
    console.log('Column reconciled successfully with Linking: In-Table Linking reconciler.');
  });

  test('Reconcile Linking: In-Table Linking (GeoNames)', async ({ page }) => {
    test.setTimeout(120000);
    const ui = getComponents(page);
    const tableName = 'table_inTableLinking';
    await getOrCreateTable(page, tableName, inTableLinkingPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await reconciliationDialog(page, 'country', 'In-Table Linking', 'Linking: In-Table Linking');
    await reconcilerInTableConfig(page, 'geo (GeoNames)', 'geonamesId');
    await expect(page.getByText('Learn more about annotation')).toBeVisible({ timeout: 10000000 });
    await expect(page.getByRole('table').getByText('inTableLinker')).toBeVisible();

    await ui.expandCellBtn.click();
    await expect(page.getByRole('link', { name: 'geo:3117735' }).first()).toBeVisible();
    console.log('Column reconciled successfully with Linking: In-Table Linking reconciler.');
  });

  test('Reconcile Linking: In-Table Linking (Geocoding GeoNames)', async ({ page }) => {
    test.setTimeout(120000);
    const ui = getComponents(page);
    const tableName = 'table_inTableLinking';
    await getOrCreateTable(page, tableName, inTableLinkingPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await reconciliationDialog(page, 'country', 'In-Table Linking', 'Linking: In-Table Linking');
    await reconcilerInTableConfig(page, 'geoCoord (geoCoding)', 'coordinates');
    await expect(page.getByText('Learn more about annotation')).toBeVisible({ timeout: 10000000 });
    await expect(page.getByRole('table').getByText('inTableLinker')).toBeVisible();

    await ui.expandCellBtn.click();
    await expect(page.getByRole('link', { name: 'geoCoord:40.41694444444445,-3.703333333333333' }).first()).toBeVisible();
    console.log('Column reconciled successfully with Linking: In-Table Linking reconciler.');
  });

  test('Reconcile Linking: In-Table Linking (Geocoding HERE)', async ({ page }) => {
    test.setTimeout(120000);
    const ui = getComponents(page);
    const tableName = 'table_inTableLinking';
    await getOrCreateTable(page, tableName, inTableLinkingPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await reconciliationDialog(page, 'country', 'In-Table Linking', 'Linking: In-Table Linking');
    await reconcilerInTableConfig(page, 'georss (geoCoding)', 'coordinates');
    await expect(page.getByText('Learn more about annotation')).toBeVisible({ timeout: 10000000 });
    await expect(page.getByRole('table').getByText('inTableLinker')).toBeVisible();

    await ui.expandCellBtn.click();
    await expect(page.getByRole('link', { name: 'georss:40.41694444444445,-3.703333333333333' }).first()).toBeVisible();
    console.log('Column reconciled successfully with Linking: In-Table Linking reconciler.');
  });
});

test('Reconcile Geocoding: Geo Coordinates (HERE)', async ({ page }) => {
  test.setTimeout(120000);
  test.skip(!baseDirectory || !chronos.username || !chronos.password, 'Please configure TEST_BASE_DIRECTORY and Chronos credentials in .env');

  const evalDatasetName = 'Evaluation';
  const tableName = 'table_sample';

  await login(page, urlChronos, chronos.username, chronos.password);
  await getOrCreateDataset(page, evalDatasetName);
  await expect(page.getByRole('heading', { name: evalDatasetName })).toBeVisible();
  console.log(`Dataset "${evalDatasetName}" opened.`);

  await getOrCreateTable(page, tableName, sampleCsvPath);
  await page.getByRole('link', { name: tableName }).click();
  await expect(page.getByRole('textbox').first()).toBeVisible();
  console.log('Table opened.');

  await reconciliationDialog(page, 'Match Location', 'Geo Coordinates', 'Geocoding: Geo Coordinates (HERE)');
  await reconcilerConfig(page, ['Match Country']);
  await expect(page.getByText('Learn more about annotation')).toBeVisible({ timeout: 10000000 });
  await expect(page.getByText('geocodingHere')).toBeVisible();

  await page.locator('div:nth-child(2) > div:nth-child(3) > .MuiButtonBase-root').click();
  await expect(page.getByRole('link', { name: 'georss:48.64607,9.45235' })).toBeVisible();
  console.log('Column reconciled successfully with Geocoding: Geo Coordinates (HERE) reconciler.');
});

test('Reconcile Linking: Text Annotation: NER (GateNLP)', async ({ page }) => {
  test.setTimeout(120000);
  test.skip(!baseDirectory || !chronos.username || !chronos.password, 'Please configure TEST_BASE_DIRECTORY and Chronos credentials in .env');

  const evalDatasetName = 'Evaluation';
  const tableName = 'table_textAnnotation';

  await login(page, urlChronos, chronos.username, chronos.password);
  await getOrCreateDataset(page, evalDatasetName);
  await expect(page.getByRole('heading', { name: evalDatasetName })).toBeVisible();
  console.log(`Dataset "${evalDatasetName}" opened.`);

  await getOrCreateTable(page, tableName, textAnnotationCsvPath);
  await page.getByRole('link', { name: tableName }).click();
  const tableNameInput = page.getByLabel('Table name');
  await expect(tableNameInput).toBeVisible();
  await expect(tableNameInput).toHaveValue(tableName);
  console.log('Table opened.');

  /**
   * Open Reconciliation Dialog of a specific column and select a group service, and then a reconciler
   * * @param {import('@playwright/test').Page} page
   * @param {string} columnName
   * @param {string} groupService
   * @param {string} service
   */
  await reconciliationDialog(page, 'Description', 'Wikidata', 'Text Annotation: NER (GateNLP)');
  /**
   * Configuration of the reconciler
   * * @param {import('@playwright/test').Page} page
   * @param {string[]} additionalColumns
   */
  await reconcilerConfig(page, []);
  await expect(page.getByText('Learn more about annotation')).toBeVisible({ timeout: 10000000 });
  console.log('Column reconciled successfully with Linking: Text Annotation: NER (GateNLP) reconciler.');
});
