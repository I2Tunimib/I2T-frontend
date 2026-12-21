import { test, expect } from '@playwright/test';
import { login, getOrCreateDataset, getOrCreateTable, openTestDataset } from '../utils/setup.utils';
import { TEST_CONFIG } from '../test.config';
import {
  chMatchingConfig,
  cofogLlmClassifierConfig,
  customLlmExtenderConfig,
  customLlmModifierConfig,
  customLlmReconcilerConfig,
  customLlmReconcilerWikidataConfig,
  genAIDialog
} from "../utils/generative_ai.utils";
import { extensionDialog, propertiesConfig } from "../utils/extension.utils";

const { baseDirectory, datasetName, urlChronos, chronos } = TEST_CONFIG;
const sampleCsvPath = `${baseDirectory}/table_sample.csv`;
const extensionGenFilePath = `${baseDirectory}/table_extensionGen.json`;

test.describe('Test in local', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!baseDirectory, 'Please configure TEST_BASE_DIRECTORY in .env');
    await openTestDataset(page, datasetName);
    console.log(`Dataset "${datasetName}" opened.`);
  });

  test('Modification: Custom - Join', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_genAI';
    await getOrCreateTable(page, tableName, sampleCsvPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await genAIDialog(page, 'Match Location', 'Modification', 'Custom (LLM Modifier)');
    console.log('Custom (LLM Modifier) selected.');

    /**
     * Configuration of Custom (LLM Modifier) modifier
     * * @param {import('@playwright/test').Page} page
     * @param {string} option
     * @param {string} instruction
     * @param {string[]} additionalColumns
     * @param {string} namingMode
     * @param {string} newColumn
     */
    await customLlmModifierConfig(
      page,
      'Join multiple',
      'Merge Match Location and Match Country into a joined column using a comma as separator. Trim spaces and capitalize properly. From right (last occurrence)',
      [],
      'Use default names',
      '',
    );
    console.log('Column modified successfully with Custom (LLM Modifier) modifier.');
  });

  test('Modification: Custom - Split', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_genAI';
    await getOrCreateTable(page, tableName, sampleCsvPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await genAIDialog(page, 'Manager', 'Modification', 'Custom (LLM Modifier)');
    console.log('Custom (LLM Modifier) selected.');

    await customLlmModifierConfig(
      page,
      'Split a single column',
      'From \'Manager\' extract name, and surname. Return values exactly as: Manager_Name | Manager_Surname.',
      [],
      'Rename',
      'Manager_Name, Manager_Surname',
    );
    console.log('Column modified successfully with Custom (LLM Modifier) modifier.');
  });

  test('Modification: Custom - Edit', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_genAI';
    await getOrCreateTable(page, tableName, sampleCsvPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await genAIDialog(page, 'Match Date', 'Modification', 'Custom (LLM Modifier)');
    console.log('Custom (LLM Modifier) selected.');

    await customLlmModifierConfig(
      page,
      'Edit',
      'Standardize dates to ISO format (YYYY-MM-DD). If missing, return an empty string.',
      [],
      '',
      '',
    );
    console.log('Column modified successfully with Custom (LLM Modifier) modifier.');
  });

  test('Reconciliation: Custom', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_genAI';
    await getOrCreateTable(page, tableName, sampleCsvPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await genAIDialog(page, 'Match Location', 'Reconciliation', 'Custom (LLM Reconciler)');
    console.log('Custom (LLM Reconciler) selected.');

    /**
     * Configuration of Custom (LLM Reconciler) reconciler
     * * @param {import('@playwright/test').Page} page
     * @param {string} prefix
     * @param {string} baseURI
     * @param {string} instructions
     */
    await customLlmReconcilerConfig(
      page,
      'geo',
      'https://www.geonames.org/',
      'Match this location to a GeoNames entity. Return the entity ID, name, description, and confidence score (0-100).'
    );
    console.log('Column reconciler successfully with Custom (LLM Reconciler) reconciler.');
  });

  test('Reconciliation: Custom - Wikidata', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_genAI';
    await getOrCreateTable(page, tableName, sampleCsvPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await genAIDialog(page, 'Match Location', 'Reconciliation', 'Custom Wikidata (LLM Reconciler)');
    console.log('Custom Wikidata (LLM Reconciler) selected.');

    /**
     * Configuration of Custom Wikidata (LLM Reconciler) reconciler
     * * @param {import('@playwright/test').Page} page
     * @param {string[]} additionalColumns
     */
    await customLlmReconcilerWikidataConfig(
      page,
      ['Match Country'],
    );
    console.log('Column reconciled successfully with Custom Wikidata (LLM Reconciler) reconciler.');
  });

  test('Extension: COFOG', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_extensionGenAI';
    await getOrCreateTable(page, tableName, extensionGenFilePath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await extensionDialog(page, 'Supplier', 'Annotation properties (Wikidata)');
    await propertiesConfig(page, 'Supplier', 'Annotation properties (Wikidata)', ['Description of entities']);
    console.log('Table extended successfully with Annotation Properties (Wikidata) extender.');

    await genAIDialog(page, 'Supplier', 'Extension', 'COFOG (LLM Classifier)');
    console.log('COFOG (LLM Classifier) selected.');

    /**
     * Configuration of COFOG (LLM Classifier) extender
     * * @param {import('@playwright/test').Page} page
     * @param {string} description
     * @param {string} country
     */
    await cofogLlmClassifierConfig(
      page,
      'description_Supplier',
      '',
    );
    console.log('Table extended successfully with COFOG extender.');
  });

  test('Extension: Custom', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_genAI';
    await getOrCreateTable(page, tableName, sampleCsvPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await genAIDialog(page, 'Match Country', 'Extension', 'Custom (LLM Extender)');
    console.log('Custom (LLM Extender) selected.');

    /**
     * Configuration of Custom (LLM Extender) extender
     * * @param {import('@playwright/test').Page} page
     * @param {string} newColumns
     * @param {string} instructions
     * */
    await customLlmExtenderConfig(
      page,
      'Supplier_Length',
      'Count the characters and return as Supplier_Length.'
    );
    console.log('Table extended successfully with Custom (LLM Extender) extender.');
  });
});

test('Extension: CH', async ({ page }) => {
  test.setTimeout(120000);
  test.skip(!baseDirectory || !chronos.username || !chronos.password, 'Please configure TEST_BASE_DIRECTORY, TEST_CHRONOS_USERNAME and TEST_CHRONOS_PASSWORD in .env');

  const evalDatasetName = 'Evaluation';
  const tableName = 'table_extension';

  await login(page, urlChronos, chronos.username, chronos.password);
  await getOrCreateDataset(page, evalDatasetName);
  await expect(page.getByRole('heading', { name: evalDatasetName })).toBeVisible();
  console.log(`Dataset "${evalDatasetName}" opened.`);

  await getOrCreateTable(page, tableName, extensionGenFilePath);
  await page.getByRole('link', { name: tableName }).click();
  await expect(page.getByRole('textbox').first()).toBeVisible();
  console.log('Table opened.');

  await genAIDialog(page, 'Supplier', 'Extension', 'CH Matching - Private');
  console.log('CH Matching - Private selected.');

  /**
   * Configuration of CH Matching - Private extender
   * * @param {import('@playwright/test').Page} page
   * @param {string} description
   * @param {string} country
   */
  await chMatchingConfig(
    page,
    [],
  );
  console.log('Table extended successfully with CH Matching - Privateextender.');
});
