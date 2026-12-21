import { expect, type Page } from '@playwright/test';
import { getComponents } from "./components.utils";

export const genAIDialog = async (
  page: Page,
  columnName: string,
  operationType: string,
  service: string,
) => {
  const ui = getComponents(page);

  const column = page.getByRole('table').getByText(columnName, { exact: true });
  const classAttr = await column.getAttribute('class') || '';
  const isSelected = classAttr.includes('Selected');

  if (!isSelected) {
    await column.scrollIntoViewIfNeeded();
    await column.click();
  }

  await ui.genAIBtn.click();
  await expect(page.getByRole('heading', { name: 'Services - Gen AI' })).toBeVisible();
  await page.getByText('Choose a service type...').click();
  await page.getByRole('option', { name: operationType, exact: true }).click();

  await expect(page.getByText('Choose a service of the selected type')).toBeEnabled();
  await page.getByText('Choose a service of the selected type').click();
  await page.getByRole('option', { name: service }).click();

  await expect(page.getByText(service).first()).toBeVisible();
};

export const customLlmModifierConfig = async (
  page: Page,
  option: string,
  instruction: string,
  additionalColumns?: string[],
  namingMode?: string,
  newColumn?: string
) => {
  const ui = getComponents(page);

  await page.getByRole('radio', { name: option }).check();

  if (additionalColumns) {
    if (additionalColumns.length !== 0) {
      const contextSelect = page.locator('#mui-component-select-columnToJoin');
      await contextSelect.click();
      for (const column of additionalColumns) {
        await page.getByRole('option', { name: column, exact: true }).click();
      }
      await ui.confirmComponentBtn('listbox').click();

      if (additionalColumns.length > 2) {
        const supportColumns = additionalColumns.join(' , ');
        await expect(page.getByRole('combobox', { name: supportColumns })).toBeVisible({ timeout: 10000 });
      } else {
        await expect(page.getByRole('combobox', { name: additionalColumns[0] })).toBeVisible({ timeout: 10000 });
      }
    }
  }

  if (namingMode) {
    await page.getByRole('radio', { name: namingMode }).check();
  }

  const instructionsInput = page.getByRole('textbox', { name: 'Modification prompt' });
  await instructionsInput.click();
  await instructionsInput.fill(instruction);
  await expect(instructionsInput).toHaveValue(instruction);

  await ui.confirmBtn.click();
  if (newColumn) {
    if (option === "Split a single column") {
      await expect(page.getByText('columns processed')).toBeVisible();
    } else {
      await expect(page.getByText('column processed')).toBeVisible();
    }
  }
  await expect(page.getByText('column updated')).toBeVisible();
};

export const customLlmReconcilerConfig = async (
  page: Page,
  prefix: string,
  baseURI: string,
  instruction: string
) => {
  const prefixInput = page.getByRole('textbox', { name: 'wd' });
  await prefixInput.click();
  await prefixInput.fill(prefix);
  await expect(prefixInput).toHaveValue(prefix);

  const baseURIInput = page.getByRole('textbox', { name: 'https://www.wikidata.org/wiki/' });
  await baseURIInput.click();
  await baseURIInput.fill(baseURI);
  await expect(baseURIInput).toHaveValue(baseURI);

  const instructionsInput = page.getByRole('textbox', { name: 'Reconciliation prompt' });
  await instructionsInput.click();
  await instructionsInput.fill(instruction);
  await expect(instructionsInput).toHaveValue(instruction);

  await expect(page.getByText('column updated')).toBeVisible();
};

export const customLlmReconcilerWikidataConfig = async (page: Page, additionalColumns?: string[]) => {
  const ui = getComponents(page);

  if (additionalColumns) {
    if (additionalColumns.length !== 0) {
      const contextSelect = page.locator('#mui-component-select-additionalColumns');
      await contextSelect.click();
      for (const column of additionalColumns) {
        await page.getByRole('option', { name: column, exact: true }).click();
      }
      await ui.confirmComponentBtn('listbox').click();

      if (additionalColumns.length > 2) {
        const supportColumns = additionalColumns.join(' , ');
        await expect(page.getByRole('combobox', { name: supportColumns })).toBeVisible({ timeout: 10000 });
      } else {
        await expect(page.getByRole('combobox', { name: additionalColumns[0] })).toBeVisible({ timeout: 10000 });
      }
    }
  }

  await ui.confirmComponentBtn('dialog').click();
};

export const cofogLlmClassifierConfig = async (page: Page, description?: string, country?: string) => {
  const ui = getComponents(page);

  if (description) {
    await page.locator('#mui-component-select-description').click();
    await page.locator('#menu-description').getByText(description).click();
  }

  if (country) {
    await page.locator('#mui-component-select-country').click();
    await page.locator('#menu-country').getByText(country).click();
  }

  await ui.confirmComponentBtn('dialog').click();
};

export const customLlmExtenderConfig = async (
  page: Page,
  newColumns: string,
  instruction: string
) => {
  const ui = getComponents(page);

  const baseURIInput = page.getByRole('textbox', { name: 'Output column names' });
  await baseURIInput.click();
  await baseURIInput.fill(newColumns);
  await expect(baseURIInput).toHaveValue(newColumns);

  const instructionsInput = page.getByRole('textbox', { name: 'Reconciliation prompt' });
  await instructionsInput.click();
  await instructionsInput.fill(instruction);
  await expect(instructionsInput).toHaveValue(instruction);

  await ui.confirmComponentBtn('dialog').click();
};

export const chMatchingConfig = async (page: Page, additionalColumns?: string[]) => {
  const ui = getComponents(page);

  if (additionalColumns) {
    if (additionalColumns.length !== 0) {
      const contextSelect = page.locator('#mui-component-select-additionalColumns');
      await contextSelect.click();
      for (const column of additionalColumns) {
        await page.getByRole('option', { name: column, exact: true }).click();
      }
      await ui.confirmComponentBtn('listbox').click();

      if (additionalColumns.length > 2) {
        const supportColumns = additionalColumns.join(' , ');
        await expect(page.getByRole('combobox', { name: supportColumns })).toBeVisible({ timeout: 10000 });
      } else {
        await expect(page.getByRole('combobox', { name: additionalColumns[0] })).toBeVisible({ timeout: 10000 });
      }
    }
  }

  await ui.confirmComponentBtn('dialog').click();
};
