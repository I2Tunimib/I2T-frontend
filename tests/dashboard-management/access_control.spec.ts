import { test, expect } from '@playwright/test';
import { getOrCreateDataset, getOrCreateTable, login } from "../utils/setup.utils";
import { getComponents } from "../utils/components.utils";
import { TEST_CONFIG } from '../test.config';

const { baseDirectory, urlLocal, datasetName, tableName, admin, viewer, editor } = TEST_CONFIG;
const filePath = `${baseDirectory}/table_fullTableAnnotation.json`;

test.beforeEach(async ({ page }) => {
  test.setTimeout(120000);
  test.skip(!baseDirectory || !admin.username || !admin.password, 'Please configure TEST_BASE_DIRECTORY, TEST_USERNAME and TEST_PASSWORD in .env');

  await login(page, urlLocal, admin.username, admin.password);
  await getOrCreateDataset(page, datasetName);
  await expect(page.getByRole('heading', { name: datasetName })).toBeVisible();
  console.log('Dataset opened.');
});

test('Add viewer dataset', async ({ page }) => {
  test.setTimeout(120000);
  const ui = getComponents(page);

  await expect(page.getByRole('link', { name: datasetName, exact: true })).toBeVisible();
  await page.getByRole('link', { name: datasetName, exact: true }).hover();
  await expect(ui.accessBtn(datasetName)).toBeVisible();
  await ui.accessBtn(datasetName).click();
  await ui.addUserTarget(viewer.username, viewer.email, true, false);
  await ui.userMenuBtn.click();
  await ui.logoutBtn.click();

  await login(page, urlLocal, viewer.username, viewer.password);
  await expect(page.getByRole('link', { name: datasetName, exact: true })).toBeVisible();
  await page.getByRole('link', { name: datasetName, exact: true }).hover();
  await expect(page.getByTestId('LockOutlinedIcon').first()).toBeVisible();
  await page.getByLabel('Read only').first().hover();
  await expect(page.getByText('Read only').first()).toBeVisible();
  console.log('Viewer added successfully.');
});

test('Add editor dataset', async ({ page }) => {
  test.setTimeout(120000);
  const ui = getComponents(page);

  await expect(page.getByRole('link', { name: datasetName, exact: true })).toBeVisible();
  await page.getByRole('link', { name: datasetName, exact: true }).hover();
  await expect(ui.accessBtn(datasetName)).toBeVisible();
  await ui.accessBtn(datasetName).click();
  await ui.addUserTarget(editor.username, editor.email, false, false);
  await ui.userMenuBtn.click();
  await ui.logoutBtn.click();

  await login(page, urlLocal, editor.username, editor.password);
  await expect(page.getByRole('link', { name: datasetName, exact: true })).toBeVisible();
  await page.getByRole('link', { name: datasetName, exact: true }).hover();
  await expect(page.getByTestId('LockOpenOutlinedIcon').first()).toBeVisible();
  await page.getByLabel('Read & Write').first().hover();
  await expect(page.getByText('Read & Write').first()).toBeVisible();
  console.log('Editor added successfully.');
});

test('Remove viewer dataset', async ({ page }) => {
  test.setTimeout(120000);
  const ui = getComponents(page);

  await expect(page.getByRole('link', { name: datasetName, exact: true })).toBeVisible();
  await page.getByRole('link', { name: datasetName, exact: true }).hover();
  await expect(ui.accessBtn(datasetName)).toBeVisible();
  await ui.accessBtn(datasetName).click();
  await ui.removeUserTarget(viewer.username, viewer.email, true, false);
  await ui.userMenuBtn.click();
  await ui.logoutBtn.click();

  await login(page, urlLocal, viewer.username, viewer.password);
  await expect(page.getByRole('link', { name: datasetName, exact: true })).not.toBeVisible();
  console.log('Viewer removed successfully.');
});

test('Remove editor dataset', async ({ page }) => {
  test.setTimeout(120000);
  const ui = getComponents(page);

  await expect(page.getByRole('link', { name: datasetName, exact: true })).toBeVisible();
  await page.getByRole('link', { name: datasetName, exact: true }).hover();
  await expect(ui.accessBtn(datasetName)).toBeVisible();
  await ui.accessBtn(datasetName).click();
  await ui.removeUserTarget(editor.username, editor.email, false, false);
  await ui.userMenuBtn.click();
  await ui.logoutBtn.click();

  await login(page, urlLocal, editor.username, editor.password);
  await expect(page.getByRole('link', { name: datasetName, exact: true })).not.toBeVisible();
  console.log('Editor removed successfully.');
});

/*
test('Dataset public', async ({ page }) => {
  test.setTimeout(120000);
  const urlLocal = '/';
  const datasetName = 'Dataset_test';
  const userTarget = 'test_1';
  const passwordTarget = 'test_1';
  const ui = getComponents(page);

  await expect(page.getByRole('link', { name: datasetName, exact: true })).toBeVisible();
  await page.getByRole('link', { name: datasetName, exact: true }).hover();
  await expect(ui.accessBtn(datasetName)).toBeVisible();
  await ui.accessBtn(datasetName).click();

  await expect(page.getByRole('heading', { name: 'Visibility' })).toBeVisible();
  await page.getByRole('radio', { name: 'Public (any authenticated' }).check();
  await ui.closeBtn.click();
  await ui.userMenuBtn.click();
  await ui.logoutBtn.click();

  await login(page, urlLocal, userTarget, passwordTarget);
  await expect(page.getByRole('link', { name: datasetName, exact: true })).toBeVisible();
  await page.getByRole('link', { name: datasetName, exact: true }).hover();
  await expect(page.getByTestId('LockOutlinedIcon').first()).toBeVisible();
  await page.getByLabel('Read only').first().hover();
  await expect(page.getByText('Read only').first()).toBeVisible();
});
*/

test('Quick Actions table', async ({ page }) => {
  test.setTimeout(120000);
  const ui = getComponents(page);

  await getOrCreateTable(page, tableName, filePath);
  await page.getByRole('link', { name: tableName, exact: true }).hover();
  await expect(ui.complianceBtn).toBeVisible();
  await ui.complianceBtn.click();
  await expect(page.getByRole('heading', { name: 'Compliance report' })).toBeVisible();
  await ui.cancelBtn.click();

  await page.getByRole('link', { name: tableName, exact: true }).hover();
  await expect(ui.schemaBtn).toBeVisible();
  await ui.schemaBtn.click();
  await expect(page.getByRole('heading', { name: 'Schema Graph Visualization' })).toBeVisible();
  await page.getByRole('button').first().click();

  await page.getByRole('link', { name: tableName, exact: true }).hover();
  await expect(ui.pipelineBtn).toBeVisible();
  await ui.pipelineBtn.click();
  await expect(page.getByRole('heading', { name: 'Pipeline' })).toBeVisible();
  await ui.closePanelBtn.click();
  console.log('Quick actions successfully work.');
});

test('Table private - Add viewer table', async ({ page }) => {
  test.setTimeout(120000);
  const ui = getComponents(page);

  await getOrCreateTable(page, tableName, filePath);
  await page.getByRole('link', { name: tableName, exact: true }).hover();
  await expect(ui.accessBtn(tableName)).toBeVisible();
  await ui.accessBtn(tableName).click();
  await expect(page.getByRole('heading', { name: 'Table access control' })).toBeVisible();
  await page.getByRole('radio', { name: 'Restricted' }).check();
  await ui.addUserTarget(viewer.username, viewer.email, true, true);
  await ui.userMenuBtn.click();
  await ui.logoutBtn.click();

  await login(page, urlLocal, viewer.username, viewer.password);
  await expect(page.getByRole('link', { name: datasetName, exact: true })).toBeVisible();
  await page.getByRole('link', { name: datasetName, exact: true }).click();
  await expect(page.getByRole('link', { name: tableName, exact: true })).toBeVisible();
  await page.getByRole('link', { name: tableName, exact: true }).hover();
  await expect(page.getByTestId('LockOutlinedIcon').first()).toBeVisible();
  await page.getByLabel('Read only').first().hover();
  await expect(page.getByText('Read only').first()).toBeVisible();
  console.log('Viewer added successfully.');
});

test('Table private - Add editor table', async ({ page }) => {
  test.setTimeout(120000);
  const ui = getComponents(page);

  await getOrCreateTable(page, tableName, filePath);
  await page.getByRole('link', { name: tableName, exact: true }).hover();
  await expect(ui.accessBtn(tableName)).toBeVisible();
  await ui.accessBtn(tableName).click();
  await expect(page.getByRole('heading', { name: 'Table access control' })).toBeVisible();
  await page.getByRole('radio', { name: 'Restricted' }).check();
  await ui.addUserTarget(editor.username, editor.email, false, true);
  await ui.userMenuBtn.click();
  await ui.logoutBtn.click();

  await login(page, urlLocal, editor.username, editor.password);
  await expect(page.getByRole('link', { name: datasetName, exact: true })).toBeVisible();
  await page.getByRole('link', { name: datasetName, exact: true }).click();
  await expect(page.getByRole('link', { name: tableName, exact: true })).toBeVisible();
  await page.getByRole('link', { name: tableName, exact: true }).hover();
  await expect(page.getByTestId('LockOpenOutlinedIcon').first()).toBeVisible();
  await page.getByLabel('Read & Write').first().hover();
  await expect(page.getByText('Read & Write').first()).toBeVisible();
  console.log('Editor added successfully.');
});

test('Remove viewer table', async ({ page }) => {
  test.setTimeout(120000);
  const ui = getComponents(page);

  await getOrCreateTable(page, tableName, filePath);
  await page.getByRole('link', { name: tableName, exact: true }).hover();
  await expect(ui.accessBtn(tableName)).toBeVisible();
  await ui.accessBtn(tableName).click();
  await expect(page.getByRole('heading', { name: 'Table access control' })).toBeVisible();
  await page.getByRole('radio', { name: 'Restricted' }).check();
  await ui.removeUserTarget(viewer.username, viewer.email, true, true);
  await ui.userMenuBtn.click();
  await ui.logoutBtn.click();

  await login(page, urlLocal, viewer.username, viewer.password);
  await expect(page.getByRole('link', { name: datasetName, exact: true })).toBeVisible();
  await page.getByRole('link', { name: datasetName, exact: true }).click();
  await expect(page.getByRole('link', { name: tableName, exact: true })).not.toBeVisible();
  console.log('Viewer removed successfully.');
});

test('Remove editor table', async ({ page }) => {
  test.setTimeout(120000);
  const ui = getComponents(page);

  await getOrCreateTable(page, tableName, filePath);
  await page.getByRole('link', { name: tableName, exact: true }).hover();
  await expect(ui.accessBtn(tableName)).toBeVisible();
  await ui.accessBtn(tableName).click();
  await expect(page.getByRole('heading', { name: 'Table access control' })).toBeVisible();
  await page.getByRole('radio', { name: 'Restricted' }).check();
  await ui.removeUserTarget(editor.username, editor.email, false, true);
  await ui.userMenuBtn.click();
  await ui.logoutBtn.click();

  await login(page, urlLocal, editor.username, editor.password);
  await expect(page.getByRole('link', { name: datasetName, exact: true })).toBeVisible();
  await page.getByRole('link', { name: datasetName, exact: true }).click();
  await expect(page.getByRole('link', { name: tableName, exact: true })).not.toBeVisible();
  console.log('Editor removed successfully.');
});

/*
test('Table public', async ({ page }) => {
  test.setTimeout(120000);
  const ui = getComponents(page);

  await expect(page.getByRole('link', { name: datasetName, exact: true })).toBeVisible();
  await page.getByRole('link', { name: datasetName, exact: true }).click();
  await expect(page.getByRole('link', { name: tableName, exact: true })).toBeVisible();
  await page.getByRole('link', { name: tableName, exact: true }).hover();
  await expect(ui.accessBtn(datasetName)).toBeVisible();
  await ui.accessBtn(datasetName).click();
  await expect(page.getByRole('heading', { name: 'Table access control' })).toBeVisible();
  await page.getByRole('radio', { name: 'Public' }).check();
  await ui.closeBtn.click();
  await ui.userMenuBtn.click();
  await ui.logoutBtn.click();

  await login(page, urlLocal, viewer.username, viewer.password);
  await page.getByRole('link', { name: datasetName, exact: true }).click();
  await expect(page.getByRole('link', { name: tableName, exact: true })).toBeVisible();
  await page.getByRole('link', { name: tableName, exact: true }).hover();
  await expect(page.getByTestId('LockOutlinedIcon').first()).toBeVisible();
  await page.getByLabel('Read only').first().hover();
  await expect(page.getByText('Read only').first()).toBeVisible();
  console.log('Table public successfully.');
});
*/
