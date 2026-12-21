import { test, expect } from '@playwright/test';
import { login, getOrCreateDataset, getOrCreateTable, openTestDataset } from '../utils/setup.utils';
import {
  extensionDialogChronos,
  extensionDialog,
  meteoPropsConfig,
  propertiesConfig,
  sparqlConfig,
  wikiPropsConfig,
  geoRouteConfig,
} from "../utils/extension.utils";
import {
  reconcilerConfig,
  reconciliationDialog,
} from "../utils/reconciliation.utils";
import { dateFormatterConfig, modificationDialog } from "../utils/modification.utils";
import { TEST_CONFIG } from '../test.config';

const { baseDirectory, datasetName, urlChronos, admin } = TEST_CONFIG;
const extensionFilePath = `${baseDirectory}/table_extension.json`;
const extensionGenFilePath = `${baseDirectory}/table_extensionGen.json`;

test.describe('Test in local', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!baseDirectory, 'Please configure TEST_BASE_DIRECTORY in .env');
    await openTestDataset(page, datasetName);
    console.log(`Dataset "${datasetName}" opened.`);
  });

  test('Extension: Annotation Properties', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_extension';
    await getOrCreateTable(page, tableName, extensionFilePath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    /**
     * Open Extension Dialog of a specific column and select a extender service
     * * @param {import('@playwright/test').Page} page
     * @param {string} columnName
     * @param {string} service
     */
    await extensionDialog(page, 'Match Country', 'Annotation properties');
    /**
     * Configuration of the Annotation Properties extender
     * * @param {import('@playwright/test').Page} page
     * @param {string[]} params
     */
    await propertiesConfig(page, 'Match Country', 'Annotation properties', ['ID of entities', 'Name of entities']);
    console.log('Table extended successfully with Annotation Properties extender.');
  });

  test('Extension: Annotation Properties (Wikidata)', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_extension';
    await getOrCreateTable(page, tableName, extensionFilePath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await extensionDialog(page, 'Football Club', 'Annotation properties (Wikidata)');
    /**
     * Configuration of the Annotation Properties (Wikidata) extender
     * * @param {import('@playwright/test').Page} page
     * @param {string[]} params
     */
    await propertiesConfig(page, 'Football Club', 'Annotation properties (Wikidata)', ['ID of entities', 'URL of entities', 'Name of entities', 'Description of entities']);
    console.log('Table extended successfully with Annotation Properties (Wikidata) extender.');
  });

  test('Extension: Geo Properties (Wikidata)', async ({ page }) => {
    test.setTimeout(1200000);
    const tableName = 'table_extension';
    await getOrCreateTable(page, tableName, extensionFilePath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    const columnName = 'Match Location';
    await reconciliationDialog(page, columnName, 'Wikidata', 'Linking: Wikidata (Alligator)');
    await reconcilerConfig(page, ['Match Country']);
    await expect(page.getByText('Learn more about annotation')).toBeVisible({ timeout: 100000 });
    console.log('Column "Match Location" reconciled.');

    const column = page.getByRole('table').getByText(columnName, { exact: true });
    await column.click();
    await extensionDialog(page, 'Match Location', 'Geo Properties (Wikidata)');
    /**
     * Configuration of the Geo Properties (Wikidata) extender
     * * @param {import('@playwright/test').Page} page
     * @param {string[]} params
     */
    await propertiesConfig(page, 'Match Location', 'Geo Properties (Wikidata)', ['Coordinate', 'Time zone', 'Postal code']);
    console.log('Table extended successfully with Geo Properties (Wikidata) extender.');
  });

  test('Extension: Meteo Properties (OpenMeteo) - Daily', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_extension';
    await getOrCreateTable(page, tableName, extensionFilePath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await extensionDialog(page, 'Match Location', 'Meteo Properties (OpenMeteo)');
    /**
     * Configuration of the Meteo Properties extender
     * * @param {import('@playwright/test').Page} page
     * @param {string} columnDate
     * @param {string} granularity
     * @param {string[]} meteoParams
     * @param {boolean} comma
     */
    await meteoPropsConfig(
      page,
      'Match Location',
      'Match Date',
      'Daily',
      [
        'Number of seconds of daylight',
        'Sun rise and set times UTC',
        'Maximum daily temperature',
        'Minimum daily temperature',
        'Sum of daily precipitation',
        'Number of hours with rain'
      ],
      true,
    );
    console.log('Table extended successfully with Meteo Properties (OpenMeteo) extender.');
  });

  test('Extension: Meteo Properties (OpenMeteo) - Hourly, Error', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_extension';
    await getOrCreateTable(page, tableName, extensionFilePath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await extensionDialog(page, 'Match Location', 'Meteo Properties (OpenMeteo)');
    await meteoPropsConfig(
      page,
      'Match Location',
      'Match Date',
      'Hourly',
      [
        'Temperature',
        'Relative humidity',
        'Precipitation',
      ],
      false,
      true,
    );
    console.log('Error detected successfully in Meteo Properties (OpenMeteo): Invalid column .');
  });

  test('Extension: Meteo Properties (OpenMeteo) - Hourly', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_extension';
    await getOrCreateTable(page, tableName, extensionFilePath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await modificationDialog(page, 'Match Date', 'Date Formatter');
    await dateFormatterConfig(
      page,
      'Match Date',
      'ISO',
      'Hour and minutes (yyyy-MM-dd\'T\'HH:mm)',
      false,
      undefined,
      true,
      undefined
    );
    console.log('Column modified successfully with Date Formatter modifier.');

    await extensionDialog(page, 'Match Location', 'Meteo Properties (OpenMeteo)');
    await meteoPropsConfig(
      page,
      'Match Location',
      'Match Date_formatted',
      'Hourly',
      [
        'Temperature',
        'Relative humidity',
        'Precipitation',
      ],
      false,
    );
    console.log('Table extended successfully with Meteo Properties (OpenMeteo) extender.');
  });

  test('Extension: SPARQL (Wikidata)', async ({ page }) => {
    test.setTimeout(120000);
    const tableName = 'table_extension';
    await getOrCreateTable(page, tableName, extensionFilePath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await extensionDialog(page, 'Manager', 'SPARQL (Wikidata)');
    /**
     * Configuration of the Wikidata Properties extender
     * * @param {import('@playwright/test').Page} page
     * @param {string[]} variables
     * @param {string} body
     * @param {string} order
     * @param {string} limit
     */
    await sparqlConfig(page, 'Manager', ['?positionLabel'], '?item wdt:P413 ?position .\n' +
      'SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }', undefined, undefined);
    console.log('Table extended successfully with SPARQL (Wikidata) extender.');
  });

  test('Extension: Wikidata Properties', async ({ page }) => {
    test.setTimeout(120000);
    test.setTimeout(120000);
    const tableName = 'table_extension';
    await getOrCreateTable(page, tableName, extensionFilePath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await extensionDialog(page, 'Manager', 'Wikidata properties');
    /**
     * Configuration of the Wikidata Properties extender
     * * @param {import('@playwright/test').Page} page
     * @param {string[]} properties
     */
    await wikiPropsConfig(page, 'Manager', ['P413']);
    await expect(page.getByRole('columnheader', { name: 'position played on team' })).toBeVisible();
    console.log('Table extended successfully with Wikidata properties extender.');
  });

  test('Extension: Geo Route (OSRM) - Car', async ({ page }) => {
    test.setTimeout(1200000);
    const tableName = 'table_extensionGeoRoute';
    await getOrCreateTable(page, tableName, extensionGenFilePath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await reconciliationDialog(page, 'Match Location', 'Geo Coordinates', 'GeoCoding: Geo Coordinates (GeoNames)');
    await reconcilerConfig(page, undefined);
    await reconciliationDialog(page, 'Football City', 'Geo Coordinates', 'GeoCoding: Geo Coordinates (GeoNames)');
    await reconcilerConfig(page, undefined);

    await extensionDialog(page, 'Match Location', 'Geo Route (OSRM)');
    /**
     * Configuration of the Geo Route (OSRM) extender
     * * @param {import('@playwright/test').Page} page
     * @param {string} columnName
     * @param {string} end
     * @param {string} mode
     * @param {boolean} poi
     * @param {string[]} routeParams
     */
    await geoRouteConfig(
      page,
      'Match Location',
      'Football City',
      'By car',
      false,
      [
        'Route duration in minutes',
        'Route length in km',
        'Route path'
      ],
    );
    console.log('Table extended successfully with Geo Route (OSRM) extender.');
  });

  test('Extension: Geo Route (OSRM) - Foot', async ({ page }) => {
    test.setTimeout(1200000);
    const tableName = 'table_extensionGeoRoute';
    await getOrCreateTable(page, tableName, extensionGenFilePath);
    await page.getByRole('link', { name: tableName }).click();
    const tableNameInput = page.getByLabel('Table name');
    await expect(tableNameInput).toBeVisible();
    await expect(tableNameInput).toHaveValue(tableName);
    console.log('Table opened.');

    await reconciliationDialog(page, 'Match Location', 'Geo Coordinates', 'GeoCoding: Geo Coordinates (GeoNames)');
    await reconcilerConfig(page, undefined);
    await reconciliationDialog(page, 'Football City', 'Geo Coordinates', 'GeoCoding: Geo Coordinates (GeoNames)');
    await reconcilerConfig(page, undefined);

    await extensionDialog(page, 'Match Location', 'Geo Route (OSRM)');
    await geoRouteConfig(
      page,
      'Match Location',
      'Football City',
      'By foot',
      false,
      [
        'Route duration in minutes',
        'Route length in km',
        'Route path'
      ],
    );
    console.log('Table extended successfully with Geo Route (OSRM) extender.');
  });
});

test('Extension: Geo Route (HERE)', async ({ page }) => {
  test.setTimeout(120000);
  test.skip(!baseDirectory || !admin.username || !admin.password, 'Please configure TEST_BASE_DIRECTORY, TEST_USERNAME and TEST_PASSWORD in .env');

  const tableName = 'table_extension';
  await login(page, urlChronos, admin.username, admin.password);
  await getOrCreateDataset(page, datasetName);
  await expect(page.getByRole('heading', { name: datasetName })).toBeVisible();
  console.log('Dataset "Dataset_test" opened.');

  await getOrCreateTable(page, tableName, extensionFilePath);
  await page.getByRole('link', { name: tableName }).click();
  await expect(page.getByRole('textbox').first()).toBeVisible();
  console.log('Table opened.');

  await extensionDialogChronos(page, 'Match Location', 'Geo Route (HERE)');
  /**
   * Configuration of the Geo Route (HERE) extender
   * * @param {import('@playwright/test').Page} page
   * @param {string} end
   * @param {string} mode
   * @param {boolean} poi
   * @param {string[]} routeParams
   */
  await geoRouteConfig(
    page,
    'Match Location',
    'Football City',
    undefined,
    true,
    [
      'Route duration in minutes',
      'Route length in km',
      'Route path'
    ],
  );

  await expect(page.getByRole('gridcell', { name: 'null' }).nth(5)).not.toBeVisible();
  await expect(page.getByRole('gridcell', { name: 'null' }).nth(4)).not.toBeVisible();
  await expect(page.getByRole('gridcell', { name: 'null' }).nth(3)).not.toBeVisible();
  console.log('Table extended successfully with Geo Route (HERE) extender.');
});
