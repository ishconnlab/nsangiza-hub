import { test, expect } from '@playwright/test'

test('landing page exposes both core services', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Psychological Support & Mental Health')).toBeVisible()
  await expect(page.getByText('Business Counselling & Development')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Find mental-health support' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Find a business advisor' })).toBeVisible()
})

test('psychological and business directories load', async ({ page }) => {
  await page.goto('/psychological-support')
  await expect(page.getByText('Find psychological support')).toBeVisible()
  await page.goto('/business-counselling')
  await expect(page.getByText('Find a business advisor')).toBeVisible()
})

test('mobile navigation remains reachable', async ({ page }, testInfo) => {
  await page.goto('/')
  if (testInfo.project.name === 'mobile') {
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeVisible()
  }
})
