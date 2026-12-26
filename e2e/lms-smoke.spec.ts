import { expect, test } from '@playwright/test';

test.describe('LMS Critical Flows E2E', () => {
  test('Plans listing navigates to Starter details and invalid plan-01 shows Not Found UI', async ({
    page,
  }) => {
    await page.goto('/admin/plans');
    await expect(page.getByRole('link', { name: 'Starter' })).toBeVisible();
    await page.getByRole('link', { name: 'Starter' }).click();

    await expect(page).toHaveURL(/\/admin\/plans\/plan-starter$/);
    await expect(
      page.getByRole('heading', { name: 'Starter', exact: true }),
    ).toBeVisible();

    await page.goto('/admin/plans/plan-01');
    await expect(page.getByText('Plan not found')).toBeVisible();
    await expect(
      page.getByText(/No subscription plan exists with ID "plan-01"/i),
    ).toBeVisible();
  });

  test('Students Section filter distinguishes same-named sections across classes', async ({
    page,
  }) => {
    await page.goto('/students');
    const sectionSelect = page.getByLabel('Filter by section');
    const optionTexts = await sectionSelect.locator('option').allTextContents();

    expect(optionTexts).toContain('Class 10 · Section A');
    expect(optionTexts).toContain('Class 8 · Section A');
    expect(optionTexts).toContain('Class 9 · Section B');

    await page.getByLabel('Filter by class').selectOption('cls-10');
    const class10Options = await sectionSelect
      .locator('option')
      .allTextContents();
    expect(class10Options).toEqual(['All Sections', 'Section A', 'Section B']);
  });

  test('Diary & Homework teacher filters include Hina Javed on both tabs', async ({
    page,
  }) => {
    await page.goto('/diary');
    const hwTeacher = page.getByLabel('Filter homework by teacher');
    await hwTeacher.selectOption('Hina Javed');
    await expect(
      page
        .getByRole('table')
        .getByRole('link', { name: 'Comprehension & Grammar Practice', exact: true }),
    ).toBeVisible();

    await page.getByRole('tab', { name: /Daily Diary Entries/i }).click();
    const diaryTeacher = page.getByLabel('Filter diary by teacher');
    await diaryTeacher.selectOption('Hina Javed');
    await expect(
      page.getByText(/Active and Passive Voice \(Past Tense\)/),
    ).toBeVisible();
  });
});
