import { test, expect } from '@playwright/test';
import { login, getOrCreateDataset, getOrCreateTable } from '../utils/setup.utils';
import { getComponents } from "../utils/components.utils";
import { TEST_CONFIG } from '../test.config';

const { baseDirectory, urlChronos, chronos } = TEST_CONFIG;
const filePath = `${baseDirectory}/table_fullTableAnnotation.json`;

test.beforeEach(async ({ page }) => {
  test.skip(
    !baseDirectory || !chronos.username || !chronos.password,
    'Please configure TEST_BASE_DIRECTORY and Chronos credentials in .env',
  );

  const datasetName = 'Evaluation';
  const tableName = 'table_export';

  await login(page, urlChronos, chronos.username, chronos.password);
  await getOrCreateDataset(page, datasetName);
  await expect(page.getByRole('heading', { name: datasetName })).toBeVisible();
  console.log('Dataset "Evaluation" opened.');
  await getOrCreateTable(page, tableName, filePath);
  await page.getByRole('link', { name: tableName }).click();
  await expect(page.getByRole('textbox').first()).toBeVisible();
  console.log('Table opened.');
});

test('Export JSON Format', async ({ page }) => {
  const ui = getComponents(page);

  //Open Export dialog
  await ui.exportBtn.click();
  await expect(page.getByRole('heading', { name: 'Export' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Export type' }).click();
  await page.getByRole('option', { name: 'Table' }).click();
  await expect(page.getByRole('combobox', { name: 'Export format' })).toBeEnabled();
  await page.getByRole('combobox', { name: 'Export format' }).click();
  await page.getByRole('option', { name: 'JSON (W3C Compliant)' }).click();

  //Downloading
  await expect(ui.confirmBtn).toBeEnabled();
  await ui.confirmBtn.click();
  console.log('JSON exported successfully.');
});

test('Export CSV Format', async ({ page }) => {
  const ui = getComponents(page);

  //Open Export dialog
  await ui.exportBtn.click();
  await expect(page.getByRole('heading', { name: 'Export' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Export type' }).click();
  await page.getByRole('option', { name: 'Table' }).click();
  await expect(page.getByRole('combobox', { name: 'Export format' })).toBeEnabled();
  await page.getByRole('combobox', { name: 'Export format' }).click();
  await page.getByRole('option', { name: 'CSV' }).click();

  //Downloading
  await expect(ui.confirmBtn).toBeEnabled();
  await ui.confirmBtn.click();
  console.log('CSV exported successfully.');
});

test('Export RDF turtle Format', async ({ page }) => {
  const ui = getComponents(page);

  //Open Export dialog
  await ui.exportBtn.click();
  await expect(page.getByRole('heading', { name: 'Export' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Export type' }).click();
  await page.getByRole('option', { name: 'Table' }).click();
  await expect(page.getByRole('combobox', { name: 'Export format' })).toBeEnabled();
  await page.getByRole('combobox', { name: 'Export format' }).click();
  await page.getByRole('option', { name: 'RDF' }).click();

  //RDF config
  await page.getByRole('combobox', { name: 'Output RDF format' }).click();
  await page.getByRole('option', { name: 'Turtle (.ttl)' }).click();
  await page.getByRole('textbox', { name: '@base URI' }).click();
  await page.getByRole('textbox', { name: '@base URI' }).fill('http://example.org/');
  await expect(page.getByRole('textbox', { name: '@base URI' })).toHaveValue('http://example.org/');
  await page.getByRole('radio', { name: 'All (Including all matching' }).check();

  //Donwloading
  await expect(ui.confirmBtn).toBeEnabled();
  await ui.confirmBtn.click();
  console.log('RDF turtle exported successfully.');
});

test('Export RDF XML Format', async ({ page }) => {
  const ui = getComponents(page);

  //Open Export dialog
  await ui.exportBtn.click();
  await expect(page.getByRole('heading', { name: 'Export' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Export type' }).click();
  await page.getByRole('option', { name: 'Table' }).click();
  await expect(page.getByRole('combobox', { name: 'Export format' })).toBeEnabled();
  await page.getByRole('combobox', { name: 'Export format' }).click();
  await page.getByRole('option', { name: 'RDF' }).click();

  //RDF config
  await page.getByRole('combobox', { name: 'Output RDF format' }).click();
  await page.getByRole('option', { name: 'XML (.rdf)' }).click();
  await page.getByRole('textbox', { name: '@base URI' }).click();
  await page.getByRole('textbox', { name: '@base URI' }).fill('http://example.org/');
  await expect(page.getByRole('textbox', { name: '@base URI' })).toHaveValue('http://example.org/');
  await page.getByRole('radio', { name: 'All (Including all matching' }).check();

  //Downloading
  await expect(ui.confirmBtn).toBeEnabled();
  await ui.confirmBtn.click();
  console.log('RDF XML exported successfully.');
});

test('Export RDF JSON-LD Format', async ({ page }) => {
  const ui = getComponents(page);

  //Open Export dialog
  await ui.exportBtn.click();
  await expect(page.getByRole('heading', { name: 'Export' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Export type' }).click();
  await page.getByRole('option', { name: 'Table' }).click();
  await expect(page.getByRole('combobox', { name: 'Export format' })).toBeEnabled();
  await page.getByRole('combobox', { name: 'Export format' }).click();
  await page.getByRole('option', { name: 'RDF' }).click();

  //RDF config
  await page.getByRole('combobox', { name: 'Output RDF format' }).click();
  await page.getByRole('option', { name: 'JSON-LD (.jsonld)' }).click();
  await page.getByRole('textbox', { name: '@base URI' }).click();
  await page.getByRole('textbox', { name: '@base URI' }).fill('http://example.org/');
  await expect(page.getByRole('textbox', { name: '@base URI' })).toHaveValue('http://example.org/');
  await page.getByRole('radio', { name: 'All (Including all matching' }).check();

  //Downloading
  await expect(ui.confirmBtn).toBeEnabled();
  await ui.confirmBtn.click();
  console.log('RDF JSON-LD exported successfully.');
});

test('Export RDF TriG Format', async ({ page }) => {
  const ui = getComponents(page);

  //Open Export dialog
  await ui.exportBtn.click();
  await expect(page.getByRole('heading', { name: 'Export' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Export type' }).click();
  await page.getByRole('option', { name: 'Table' }).click();
  await expect(page.getByRole('combobox', { name: 'Export format' })).toBeEnabled();
  await page.getByRole('combobox', { name: 'Export format' }).click();
  await page.getByRole('option', { name: 'RDF' }).click();

  //RDF config
  await page.getByRole('combobox', { name: 'Output RDF format' }).click();
  await page.getByRole('option', { name: 'TriG (.trig)' }).click();
  await page.getByRole('textbox', { name: '@base URI' }).click();
  await page.getByRole('textbox', { name: '@base URI' }).fill('http://example.org/');
  await expect(page.getByRole('textbox', { name: '@base URI' })).toHaveValue('http://example.org/');
  await page.getByRole('radio', { name: 'All (Including all matching' }).check();
  await expect(ui.confirmBtn).toBeEnabled();
  await ui.confirmBtn.click();
  console.log('RDF TriG exported successfully.');
});

test('Export RDF TriX Format', async ({ page }) => {
  const ui = getComponents(page);

  //Open Export dialog
  await ui.exportBtn.click();
  await expect(page.getByRole('heading', { name: 'Export' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Export type' }).click();
  await page.getByRole('option', { name: 'Table' }).click();
  await expect(page.getByRole('combobox', { name: 'Export format' })).toBeEnabled();
  await page.getByRole('combobox', { name: 'Export format' }).click();
  await page.getByRole('option', { name: 'RDF' }).click();

  //RDF config
  await page.getByRole('combobox', { name: 'Output RDF format' }).click();
  await page.getByRole('option', { name: 'TriX (.trix)' }).click();
  await page.getByRole('textbox', { name: '@base URI' }).click();
  await page.getByRole('textbox', { name: '@base URI' }).fill('http://example.org/');
  await expect(page.getByRole('textbox', { name: '@base URI' })).toHaveValue('http://example.org/');
  await page.getByRole('radio', { name: 'All (Including all matching' }).check();

  //Downloading
  await expect(ui.confirmBtn).toBeEnabled();
  await ui.confirmBtn.click();
  console.log('RDF TriX exported successfully.');
});

test('Export RDF N-Quads Format', async ({ page }) => {
  const ui = getComponents(page);

  //Open Export dialog
  await ui.exportBtn.click();
  await expect(page.getByRole('heading', { name: 'Export' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Export type' }).click();
  await page.getByRole('option', { name: 'Table' }).click();
  await expect(page.getByRole('combobox', { name: 'Export format' })).toBeEnabled();
  await page.getByRole('combobox', { name: 'Export format' }).click();
  await page.getByRole('option', { name: 'RDF' }).click();

  //RDF config
  await page.getByRole('combobox', { name: 'Output RDF format' }).click();
  await page.getByRole('option', { name: 'N-Quads (.nq)' }).click();
  await page.getByRole('textbox', { name: '@base URI' }).click();
  await page.getByRole('textbox', { name: '@base URI' }).fill('http://example.org/');
  await expect(page.getByRole('textbox', { name: '@base URI' })).toHaveValue('http://example.org/');
  await page.getByRole('radio', { name: 'All (Including all matching' }).check();

  //Downloading
  await expect(ui.confirmBtn).toBeEnabled();
  await ui.confirmBtn.click();
  console.log('RDF N-Quads exported successfully.');
});

test('Export RDF N-Triples Format', async ({ page }) => {
  const ui = getComponents(page);

  //Open Export dialog
  await ui.exportBtn.click();
  await expect(page.getByRole('heading', { name: 'Export' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Export type' }).click();
  await page.getByRole('option', { name: 'Table' }).click();
  await expect(page.getByRole('combobox', { name: 'Export format' })).toBeEnabled();
  await page.getByRole('combobox', { name: 'Export format' }).click();
  await page.getByRole('option', { name: 'RDF' }).click();

  //RDF config
  await page.getByRole('combobox', { name: 'Output RDF format' }).click();
  await page.getByRole('option', { name: 'N-Triples (.nt)' }).click();
  await page.getByRole('textbox', { name: '@base URI' }).click();
  await page.getByRole('textbox', { name: '@base URI' }).fill('http://example.org/');
  await expect(page.getByRole('textbox', { name: '@base URI' })).toHaveValue('http://example.org/');
  await page.getByRole('radio', { name: 'All (Including all matching' }).check();

  //Downloading
  await expect(ui.confirmBtn).toBeEnabled();
  await ui.confirmBtn.click();
  console.log('RDF N-Triples exported successfully.');
});

test('Export Python Pipeline Format', async ({ page }) => {
  const ui = getComponents(page);

  //Open Export dialog
  await ui.exportBtn.click();
  await expect(page.getByRole('heading', { name: 'Export' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Export type' }).click();
  await page.getByRole('option', { name: 'Pipeline' }).click();
  await expect(page.getByRole('combobox', { name: 'Export format' })).toBeEnabled();
  await page.getByRole('combobox', { name: 'Export format' }).click();
  await page.getByRole('option', { name: 'Python pipeline' }).click();
  await expect(ui.confirmBtn).toBeEnabled();
  await ui.confirmBtn.click();
  console.log('Python Pipeline exported successfully.');
});

test('Export Jupyter Pipeline Format', async ({ page }) => {
  const ui = getComponents(page);

  //Open Export dialog
  await ui.exportBtn.click();
  await expect(page.getByRole('heading', { name: 'Export' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Export type' }).click();
  await page.getByRole('option', { name: 'Pipeline' }).click();
  await expect(page.getByRole('combobox', { name: 'Export format' })).toBeEnabled();
  await page.getByRole('combobox', { name: 'Export format' }).click();
  await page.getByRole('option', { name: 'Jupyter notebook pipeline' }).click();
  await expect(ui.confirmBtn).toBeEnabled();
  await ui.confirmBtn.click();
  console.log('Jupyter Pipeline exported successfully.');
});
