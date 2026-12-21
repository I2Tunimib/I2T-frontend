import { expect } from '@playwright/test';
import { TEST_CONFIG } from '../test.config';

export const login = async (
  page,
  url = TEST_CONFIG.urlLocal,
  username = TEST_CONFIG.admin.username,
  password = TEST_CONFIG.admin.password
) => {
  await page.goto(url);
  await page.getByRole('link', { name: 'Get started' }).click();
  await page.locator('input[name="username"]').fill(username);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole('button', { name: 'Confirm', exact: true }).click();
  await expect(page).toHaveURL(/datasets/, { timeout: 10000 });
  const dashboardHeader = page.getByRole('heading', { name: 'Datasets' });
  await expect(dashboardHeader).toBeVisible();
};

export const loginChronos = async (
  page,
  url = TEST_CONFIG.urlChronos,
  username = TEST_CONFIG.chronos.username,
  password = TEST_CONFIG.chronos.password
) => {
  await page.goto(url);
  await page.getByRole('link', { name: 'Get started' }).click();
  await page.locator('input[name="username"]').fill(username);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole('button', { name: 'Confirm', exact: true }).click();
  await expect(page).toHaveURL(/datasets/, { timeout: 10000 });
  const dashboardHeader = page.getByRole('heading', { name: 'Datasets' });
  await expect(dashboardHeader).toBeVisible();
};

export const openDataset = async (page, datasetName) => {
  const datasetLink = page.getByRole('link', { name: datasetName, exact: true });
  let isVisible = await datasetLink.isVisible();
  while (!isVisible) {
    const goToPageBtn = page.getByRole('button', { name: 'Go to page' });
    if (await goToPageBtn.isVisible()) {
      await goToPageBtn.click();
      isVisible = await datasetLink.isVisible();
    } else {
      break;
    }
  }

  //Open dataset
  await datasetLink.click();
  await expect(page.getByRole('heading', { name: datasetName })).toBeVisible();
};

export const openTestDataset = async (page, datasetName) => {
  await page.goto('/datasets');
  await openDataset(page, datasetName);
};

export const openTable = async (page, tabletName) => {
  const tableLink = page.getByRole('link', { name: tabletName, exact: true });
  let isVisible = await tableLink.isVisible();
  while (!isVisible) {
    const goToPageBtn = page.getByRole('button', { name: 'Go to page' });
    if (await goToPageBtn.isVisible()) {
      await goToPageBtn.click();
      isVisible = await tableLink.isVisible();
    } else {
      break;
    }
  }

  //Open table
  await tableLink.click();
  await expect(page.getByRole('heading', { name: tabletName })).toBeVisible();
};

export const getOrCreateDataset = async (page, datasetName) => {
  const exactNameRegex = new RegExp(`^\\s*${datasetName}\\s*$`);
  const datasetLink = page.getByRole('link', { name: exactNameRegex });
  try {
    await datasetLink.waitFor({ state: 'visible', timeout: 3000 });
  } catch (e) {
    const goToPageBtn = page.getByRole('button', { name: 'Go to page' });
    if (await goToPageBtn.isVisible()) {
      await goToPageBtn.click();
      try {
        await datasetLink.waitFor({ state: 'visible', timeout: 2000 });
      } catch (err) {}
    }
  }

  if (!(await datasetLink.isVisible())) {
    await page.getByRole('button', { name: 'New dataset' }).click();
    await page.getByRole('textbox', { name: 'Dataset name' }).fill(datasetName);
    await page.getByRole('button', { name: 'Confirm', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Add dataset' })).not.toBeVisible();
  }

  await openDataset(page, datasetName);
};

export const getOrCreateTable = async (page, tableName, filePath) => {
  const exactNameRegex = new RegExp(`^\\s*${tableName}\\s*$`);
  const tableLink = page.getByRole('link', { name: exactNameRegex });

  try {
    await tableLink.waitFor({ state: 'visible', timeout: 3000 });
  } catch (e) {
    const goToPageBtn = page.getByRole('button', { name: 'Go to page' }).first();
    if (await goToPageBtn.isVisible()) {
      await goToPageBtn.click();
      try {
        await tableLink.waitFor({ state: 'visible', timeout: 2000 });
      } catch {}
    }
  }

  const tableExists = await tableLink.count() > 0 && await tableLink.isVisible();
  if (!tableExists) {
    await page.getByRole('button', { name: 'New table' }).click();
    const fileChooserPromise = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'Select file (.csv or .json)' }).click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles(filePath);
    await page.getByRole('textbox', { name: 'Table name' }).fill(tableName);
    await page.getByRole('button', { name: 'Confirm', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Add table' })).not.toBeVisible({ timeout: 100000 });
  }
  try {
    await tableLink.waitFor({ state: 'visible', timeout: 3000 });
  } catch (e) {
    const goToPageBtn = page.getByRole('button', { name: 'Go to page' }).first();
    if (await goToPageBtn.isVisible()) {
      await goToPageBtn.click();
      try {
        await tableLink.waitFor({ state: 'visible', timeout: 2000 });
      } catch {}
    }
  }
};

export const checkOrAddService = async (page, serviceName, serviceURL) => {
  const serviceRadio = page.getByRole('radio', { name: serviceName });

  if (await serviceRadio.isVisible()) {
    await serviceRadio.check();
    await expect(serviceRadio).toBeChecked();
  } else {
    await page.getByRole('button', { name: 'Add standard service...' }).click();
    await page.getByRole('textbox', { name: 'Enter the service\'s URL' }).fill(serviceURL);
    await page.getByRole('button', { name: 'Add service' }).click();
    await expect(serviceRadio).toBeChecked();
  }
};
