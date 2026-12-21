import { test, expect } from '@playwright/test';
import { login, getOrCreateDataset, getOrCreateTable, openTestDataset } from '../utils/setup.utils';
import {
  modificationDialog,
  modificationDialogChronos,
  dataCleaningConfig,
  regexConfig,
  textColumnsConfig,
  textRowsConfig,
  dateFormatterConfig,
  pseudoanonymizationConfig,
  coordsTruncationConfig
} from "../utils/modification.utils";
import { TEST_CONFIG } from '../test.config';

const { baseDirectory, datasetName, urlChronos, chronos } = TEST_CONFIG;

const dataCleaningRegexPath = `${baseDirectory}/table_dataCleaning_regex_columnsText.csv`;
const inTableLinkingPath = `${baseDirectory}/table_inTableLinking.json`;
const textRowsSinglePath = `${baseDirectory}/table_textRows_textColumnsSingle.csv`;
const dateFormatterEveryPath = `${baseDirectory}/table_dateFormatter_textColumnsEvery.csv`;
const sampleCsvPath = `${baseDirectory}/table_sample.csv`;

test.describe('Test in local', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!baseDirectory, 'Please configure TEST_BASE_DIRECTORY in .env');
    await openTestDataset(page, datasetName);
    console.log(`Dataset "${datasetName}" opened.`);
  });

  test('Modify Data Cleaning', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_dataCleaning_regex_columnsText';
    await getOrCreateTable(page, tableName, dataCleaningRegexPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await expect(page.getByText('UMBRò', { exact: true })).toBeVisible();
    /**
     * Open Modification Dialog of a specific column and select a modifier service
     * * @param {import('@playwright/test').Page} page
     * @param {string} columnName
     * @param {string} service
     */
    await modificationDialog(page, 'Supplier', 'Data Cleaning');
    console.log('Column "Supplier" selected.');

    //Normalize accents and diacritics
    /**
     * Configuration of Data Cleaning modifier
     * * @param {import('@playwright/test').Page} page
     * @param {string} option
     */
    await dataCleaningConfig(page, 'Normalize accents and diacritics');
    await expect(page.getByText('UMBRo', { exact: true })).toBeVisible();
    console.log('Normalized UMBRò -> UMBRo.');

    //Remove special characters
    await expect(page.getByText('UNDER - ARMOUR')).toBeVisible();
    await modificationDialog(page, 'Supplier', 'Data Cleaning');
    await dataCleaningConfig(page, 'Remove special characters');
    await expect(page.getByText('UNDER ARMOUR', { exact: true })).toBeVisible();
    console.log('Removed special character UNDER - ARMOUR -> UNDER ARMOUR.');

    //Remove unnecessary whitespace
    await modificationDialog(page, 'Supplier', 'Data Cleaning');
    await dataCleaningConfig(page, 'Remove unnecessary whitespace');
    console.log('Removed unnecessary whitespace.');

    //Convert uppercase
    await expect(page.getByText('Adidas', { exact: true })).toBeVisible();
    await modificationDialog(page, 'Supplier', 'Data Cleaning');
    await dataCleaningConfig(page, 'Convert to uppercase');
    await expect(page.getByText('ADIDAS', { exact: true }).first()).toBeVisible();
    console.log('Converted to uppercase.');

    //Convert lowercase
    await expect(page.getByText('PUMA', { exact: true }).first()).toBeVisible();
    await modificationDialog(page, 'Supplier', 'Data Cleaning');
    await dataCleaningConfig(page, 'Convert to lowercase');
    await expect(page.getByText('puma', { exact: true }).first()).toBeVisible();
    console.log('Converted to lowercase.');

    //Convert titlecase
    await expect(page.getByText('puma', { exact: true }).first()).toBeVisible();
    await modificationDialog(page, 'Supplier', 'Data Cleaning');
    await dataCleaningConfig(page, 'Convert to titlecase');
    await expect(page.getByText('Puma', { exact: true }).first()).toBeVisible();
    console.log('Converted to uppercase.');
  });

  test('Modify Coordinate Truncation', async ({ page, context }) => {
    test.setTimeout(120000);
    const tableName = 'table_coordsTruncation';
    await getOrCreateTable(page, tableName, inTableLinkingPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await modificationDialog(page, 'coordinates', 'Coordinate Truncation Modifier');
    console.log('Column "coordinates" selected.');

    /**
     * Configuration of Coordinate Truncation modifier
     * * @param {import('@playwright/test').Page} page
     * @param {string} decimal
     */
    await coordsTruncationConfig(page, '2');
    console.log('Column modified successfully with Coordinate Truncation modifier.');
  });

  test('Modify Regex', async ({ page, context }) => {
    test.setTimeout(120000);
    const tableName = 'table_dataCleaning_regex_columnsText';
    await getOrCreateTable(page, tableName, dataCleaningRegexPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await modificationDialog(page, 'Match Location Coordinates', 'Regular Expression Modifier');
    console.log('Column "Match Location Coordinates" selected.');

    /**
     * Configuration of Regular Expression modifier
     * * @param {import('@playwright/test').Page} page
     * @param {string} type
     * @param {string} pattern
     * @param {string} flag
     * @param {string} replacement
     * @param {string} matchIndex
     * @param {string} matchCount
     * @param {boolean} newColumn
     */
    await regexConfig(page, 'Extract all matches', '\\d+\\.\\d{1,2}', 'g', undefined, undefined, undefined, false);
    console.log('Column modified successfully with Regular Expression modifier.');
  });

  test('Modify Text to Rows & Check Error Sep', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_textRows_textColumnsSingle';
    await getOrCreateTable(page, tableName, textRowsSinglePath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await expect(page.getByText('Gabriele Maggi 886197, Nicolò Molteni 938190')).toBeVisible();
    await modificationDialog(page, 'Group member', 'Text to rows');
    console.log('Column "Group member" selected.');

    /**
     * Configuration of Text to Rows modifier
     * * @param {import('@playwright/test').Page} page
     * @param {string} separator
     */
    await textRowsConfig(page, '-');
    await expect(page.getByText('Invalid separator')).toBeVisible();
    console.log('Error.');

    await textRowsConfig(page, ',');
    await expect(page.getByText('rows added')).toBeVisible();
    await expect(page.getByText('Gabriele Maggi 886197', { exact: true })).toBeVisible();
    console.log('Column modified successfully with Text to rows modifier.');
  });

  test('Modify Text to Columns - single, rename - Error', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_textRows_textColumnsSingle';
    await getOrCreateTable(page, tableName, textRowsSinglePath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await expect(page.getByText('Gabriele Maggi 886197, Nicolò Molteni 938190')).toBeVisible();
    await modificationDialog(page, 'Group member', 'Text to rows');
    console.log('Column "Group member" selected.');

    await textRowsConfig(page, ',');
    await expect(page.getByText('rows added')).toBeVisible();
    await expect(page.getByText('Gabriele Maggi 886197', { exact: true })).toBeVisible();
    console.log('Column modified successfully with Text to rows modifier.');

    await modificationDialog(page, 'Group member', 'Text to columns / Columns to text');
    console.log('Text to columns / Columns to text selected.');

    /**
     * Configuration of Text to Columns / Columns to Text modifier
     * * @param {import('@playwright/test').Page} page
     * @param {string} operation
     * @param {string} splitMode
     * @param {string} splitDirection
     * @param {string} separator
     * @param {string} columnsJoin
     * @param {string} nameNewColumn
     */
    await textColumnsConfig(
      page,
      'Split a single column into multiple ones',
      'Split at a single occurrence',
      'From right (last occurrence)',
      ' ',
      [],
      'Fullname, Student ID',
    );
    console.log('Column modified successfully with Text to columns modifier.');

    await expect(page.getByText('Gabriele Maggi', { exact: true })).toBeVisible();
    await modificationDialog(page, 'Group member', 'Text to columns / Columns to text');
    console.log('Text to columns / Columns to text selected.');

    await textColumnsConfig(
      page,
      'Split a single column into multiple ones',
      'Split at a single occurrence',
      'From left (first occurrence)',
      '-',
      [],
      undefined
    );
    console.log('Error detected: Invalid separator.');

    await textColumnsConfig(
      page,
      'Split a single column into multiple ones',
      'Split at a single occurrence',
      'From left (first occurrence)',
      ' ',
      [],
      undefined,
    );
    console.log('Column modified successfully with Text to columns modifier.');
  });

  test('Modify Text to Columns - every, default', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_dateFormatter_textColumnsEvery';
    await getOrCreateTable(page, tableName, dateFormatterEveryPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await expect(page.getByText('08:12:34', { exact: true })).toBeVisible();
    await modificationDialog(page, 'timeB', 'Text to columns / Columns to text');
    console.log('Text to columns / Columns to text selected.');

    await textColumnsConfig(
      page,
      'Split a single column into multiple ones',
      'Split at every occurrence',
      undefined,
      ':',
      [],
      undefined,
    );
    console.log('Column modified successfully with Text to columns modifier.');
  });

  test('Modify Columns to text - additional, default', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_dataCleaning_regex_columnsText';
    await getOrCreateTable(page, tableName, dataCleaningRegexPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await modificationDialog(page, 'Match Location', 'Text to columns / Columns to text');
    console.log('Text to columns / Columns to text selected.');

    await textColumnsConfig(
      page,
      'Join multiple columns into a single one',
      undefined,
      undefined,
      ', ',
      ['Match Country'],
      undefined,
    );
    console.log('Column modified successfully with Column to text modifier.');
  });

  test('Modify Date Formatter - Error', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_dateFormatter_textColumnsEvery';
    await getOrCreateTable(page, tableName, dateFormatterEveryPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await modificationDialog(page, 'strings', 'Date Formatter');
    await dateFormatterConfig(page, 'strings', undefined, undefined, false, undefined, false, undefined);
    console.log('Error detected successfully in Date Formatter: "strings" does not contain date/time values.');
  });

  test('Modify Date Formatter - Split', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_dateFormatter_textColumnsEvery';
    await getOrCreateTable(page, tableName, dateFormatterEveryPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await modificationDialog(page, 'datetime', 'Date Formatter');
    /**
     * Configuration of Date Formatter modifier
     * * @param {import('@playwright/test').Page} page
     * @param {string} columnName
     * @param {string} format
     * @param {string} detailLevel
     * @param {boolean} splitDatetime
     * @param {string} columnJoin
     * @param {boolean} newColumn
     * @param {string} separator
     */
    await dateFormatterConfig(
      page,
      'datetime',
      'ISO 8601',
      'Hour and minutes (yyyy-MM-dd\'T\'HH:mm)', true, undefined, false, undefined
    );
    console.log('Column modified successfully with Date Formatter modifier.');
  });

  test('Modify Date Formatter - Join - dates', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_dateFormatter_textColumnsEvery';
    await getOrCreateTable(page, tableName, dateFormatterEveryPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await modificationDialog(page, 'dateA', 'Date Formatter');
    await dateFormatterConfig(
      page,
      'dateA',
      'European',
      'Hour with timezone GMT (dd/MM/yyyy HH:mm:ss z) [e.g., GMT+2]',
      false,
      'dateB',
      true,
      '--'
      );
    console.log('Column modified successfully with Date Formatter modifier.');
  });

  test('Modify Date Formatter - Join - times', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_dateFormatter_textColumnsEvery';
    await getOrCreateTable(page, tableName, dateFormatterEveryPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await modificationDialog(page, 'timeA', 'Date Formatter');
    await dateFormatterConfig(
      page,
      'timeA',
      'US (MM/dd/yyyy HH:mm:ssXXX)',
      'Hour 12h only (hh a)',
      false,
      'timeB',
      true,
      '-'
    );
    console.log('Column modified successfully with Date Formatter modifier.');
  });

  test('Modify Date Formatter - Join - datetime', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_dateFormatter_textColumnsEvery';
    await getOrCreateTable(page, tableName, dateFormatterEveryPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await modificationDialog(page, 'dateA', 'Date Formatter');
    await dateFormatterConfig(
      page,
      'dateA',
      'ISO',
      'Hour with seconds UTC (yyyy-MM-dd\'T\'HH:mm:ss\'Z\')',
      false,
      'timeB',
      true,
      undefined,
    );
    console.log('Column modified successfully with Date Formatter modifier.');
  });

  test('Modify Date Formatter - date', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_dateFormatter_textColumnsEvery';
    await getOrCreateTable(page, tableName, dateFormatterEveryPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await modificationDialog(page, 'dateB', 'Date Formatter');
    await dateFormatterConfig(
      page,
      'dateB',
      'European',
      'Hour with milliseconds (dd/MM/yyyy HH:mm:ss.SSS)',
      false,
      undefined,
      true,
      undefined,
    );
    console.log('Column modified successfully with Date Formatter modifier.');
  });

  test('Modify Date Formatter - time', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_dateFormatter_textColumnsEvery';
    await getOrCreateTable(page, tableName, dateFormatterEveryPath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await modificationDialog(page, 'timeB', 'Date Formatter');
    await dateFormatterConfig(
      page,
      'timeB',
      'US (MM/dd/yyyy HH:mm:ssXXX)',
      'Hour and minutes 12h (hh:mm a)',
      false,
      undefined,
      false,
      undefined,
    );
    console.log('Column modified successfully with Date Formatter modifier.');
  });
});

test('Modify Pseudoanonymization - default', async ({ page }) => {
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

  await modificationDialogChronos(page, 'Manager', 'Pseudoanonymization');
  /**
   * Configuration of Pseudoanonymization modifier
   * * @param {import('@playwright/test').Page} page
   * @param {string} columnName
   * @param {boolean} updateColumn
   * @param {boolean} deanonymize
   * @param {string} newColumnName
   */
  await pseudoanonymizationConfig(page, 'Manager', false, false, undefined);
  console.log('Column modified successfully with Pseudoanonymization modifier.');
});

test('Modify Pseudoanonymization - deanonymize, rename', async ({ page }) => {
  test.setTimeout(120000);
  test.skip(!baseDirectory || !chronos.username || !chronos.password, 'Please configure TEST_BASE_DIRECTORY and Chronos credentials in .env');

  const evalDatasetName = 'Evaluation';
  const tableName = 'table_sample';

  await login(page, urlChronos, chronos.username, chronos.password);
  await getOrCreateDataset(page, evalDatasetName);
  await expect(page.getByRole('textbox').first()).toBeVisible();
  console.log(`Dataset "${evalDatasetName}" opened.`);

  await getOrCreateTable(page, tableName, sampleCsvPath);
  await page.getByRole('link', { name: tableName }).click();
  await expect(page.getByRole('textbox').first()).toBeVisible();
  console.log('Table opened.');

  await modificationDialogChronos(page, 'Manager', 'Pseudoanonymization');
  await pseudoanonymizationConfig(page, 'Manager', true);

  await modificationDialogChronos(page, 'Manager', 'Pseudoanonymization');
  await pseudoanonymizationConfig(page, 'Manager', true, true, 'Manager names');
  console.log('Column modified successfully with Pseudoanonymization modifier.');
});
