import { expect, test, type Page } from '@playwright/test';

/** Answer every question in the story, with 2 employees, and land on the £65 quote. */
async function quoteWithTwoEmployees(page: Page, query = '') {
  await page.goto(`/?reset=1`);
  await expect(page).toHaveURL(/\/quote\/activity$/);
  if (query) await page.goto(`/quote/activity${query}`);

  await page.getByLabel('What does your business do?').fill('Retail bakery selling bread, cakes and pastries');
  await page.getByRole('button', { name: 'Continue to your business' }).click();

  await expect(page).toHaveURL(/\/quote\/business$/);
  await page.getByLabel('Business name').fill('Willow Bakery');
  await page.getByLabel('Building and street').fill('24 Willow Lane');
  await page.getByLabel('Town or city').fill('Bristol');
  await page.getByLabel('Postcode').fill('BS1 4QA');
  await page.getByLabel('Full name').fill('Alex Morgan');
  await page.getByLabel('Email').fill('alex@willowbakery.example');
  await page.getByLabel('Trading since').fill('2023');
  await page.getByLabel('Annual turnover').fill('180,000');
  await page.getByRole('button', { name: 'Continue to cover' }).click();

  await expect(page).toHaveURL(/\/quote\/cover$/);
  await page.getByRole('checkbox', { name: /Public liability/ }).check();
  await page.getByRole('checkbox', { name: /Business equipment/ }).check();
  // Options the demo can't price are shown, but can't be chosen.
  await expect(page.getByRole('radio', { name: /£2m/ })).toBeDisabled();
  // Stock spoilage has no price, so it has no tick box at all.
  await expect(page.getByRole('checkbox', { name: /Stock spoilage/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Continue to premises' }).click();

  await expect(page).toHaveURL(/\/quote\/details$/);
  await page.getByRole('radio', { name: /One leased shop/ }).check();
  await page.getByLabel('How many employees do you have?').fill('2');
  await page.getByRole('radio', { name: /No claims/ }).check();
  await page.getByLabel('When should cover start?').fill('2026-12-07');
  await page.getByRole('button', { name: 'Check your answers' }).click();

  await expect(page).toHaveURL(/\/quote\/summary$/);
  await page.getByRole('button', { name: 'Get my price' }).click();
  await expect(page).toHaveURL(/\/quote\/review$/, { timeout: 15_000 });
  await expect(page.getByText('£65', { exact: true })).toBeVisible();
}

async function changeEmployeesTo(page: Page, value: string) {
  await page.getByRole('button', { name: 'Change answers' }).click();
  const dialog = page.getByRole('dialog', { name: 'Your answers' });
  await expect(dialog).toBeVisible();
  await dialog.getByLabel('How many employees do you have?').fill(value);
  await dialog.getByRole('button', { name: 'Update my price' }).click();
}

test('the story: 2 employees £65, corrected to 4 at £82, accept, pay, covered', async ({ page }) => {
  await quoteWithTwoEmployees(page);

  await changeEmployeesTo(page, '4');
  await expect(page.getByText('£82', { exact: true })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText('Up £17 from your last quote.', { exact: true })).toBeVisible();
  await expect(page.getByText('£984 a year · IPT included')).toBeVisible();
  await expect(page.getByRole('img', { name: /Public liability £49.40, business equipment £23.81, insurance premium tax £8.79/i })).toBeVisible();

  await page.getByRole('checkbox', { name: /accept this quote/ }).check();
  await page.getByRole('button', { name: 'Accept and continue to payment' }).click();

  await expect(page).toHaveURL(/\/buy\/checkout$/);
  await expect(page.getByRole('radio', { name: /Once a year/ })).toBeDisabled();
  await page.getByLabel('Name on card').fill('Alex Morgan');
  await page.getByLabel('Card number').fill('4242 4242 4242 4242');
  await page.getByLabel('Expiry').fill('12/28');
  await page.getByLabel('Security code').fill('123');
  const pay = page.getByRole('button', { name: 'Pay £82 and start cover' });
  await pay.click();

  await expect(page).toHaveURL(/\/buy\/confirmation$/, { timeout: 15_000 });
  await expect(page.getByRole('heading', { name: 'You’re covered.' })).toBeVisible();
  // The printable schedule is in the page too, hidden until printing: check the copy on screen.
  await expect(page.getByText('DEMO-WB-001').filter({ visible: true }).first()).toBeVisible();

  // Leave and resume: a reload keeps the customer on their confirmation.
  await page.reload();
  // The printable schedule is in the page too, hidden until printing: check the copy on screen.
  await expect(page.getByText('DEMO-WB-001').filter({ visible: true }).first()).toBeVisible();

  await page.getByRole('link', { name: 'Go to your policy' }).click();
  await expect(page).toHaveURL(/\/policy$/);
  await expect(page.getByText('£82 a month').filter({ visible: true }).first()).toBeVisible();
});

test('a cancelled edit changes nothing', async ({ page }) => {
  await quoteWithTwoEmployees(page);
  await page.getByRole('button', { name: 'Change answers' }).click();
  const dialog = page.getByRole('dialog', { name: 'Your answers' });
  await dialog.getByLabel('How many employees do you have?').fill('4');
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText('£65', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Change answers' }).click();
  await expect(dialog.getByLabel('How many employees do you have?')).toHaveValue('2');
});

test('business details can be corrected from the quote without changing the price', async ({ page }) => {
  await quoteWithTwoEmployees(page);
  await page.getByRole('button', { name: 'Change answers' }).click();
  const dialog = page.getByRole('dialog', { name: 'Your answers' });

  // An invalid correction is caught in place and nothing is saved.
  await dialog.getByLabel('Postcode').fill('nope');
  await dialog.getByRole('button', { name: 'Save my changes' }).click();
  await expect(dialog.getByText('Enter a full UK postcode, like BS1 4QA.').first()).toBeVisible();

  await dialog.getByLabel('Postcode').fill('BS2 0JA');
  await dialog.getByLabel('Business name').fill('Willow & Rye Bakery');
  await dialog.getByLabel('Annual turnover').fill('210,000');
  await dialog.getByRole('button', { name: 'Save my changes' }).click();
  await expect(dialog).toBeHidden();

  await expect(page.getByRole('heading', { name: 'Willow & Rye Bakery, Bristol' })).toBeVisible();
  await expect(page.getByText('Your details are updated. Your price hasn’t changed.').first()).toBeVisible();
  await expect(page.getByText('£65', { exact: true })).toBeVisible();
  await expect(page.getByText('£210,000')).toBeVisible();
});

test('an employee count with no instant price is explained, not shown as an error', async ({ page }) => {
  await quoteWithTwoEmployees(page);
  await page.getByRole('button', { name: 'Change answers' }).click();
  const dialog = page.getByRole('dialog', { name: 'Your answers' });
  await dialog.getByLabel('How many employees do you have?').fill('3');

  await expect(dialog.getByText('We can’t give an instant price for 3 employees')).toBeVisible();
  await expect(dialog.getByText('Our team can quote this for you, usually within one working day.')).toBeVisible();
  // Which counts can be priced is a note for reviewers (in the demo controls), never shown to customers.
  await expect(dialog.getByText('Instant prices are available for 2 or 4 employees.')).toHaveCount(0);
  await expect(dialog.getByLabel('How many employees do you have?')).not.toHaveAttribute('aria-invalid', 'true');
  await expect(dialog.getByRole('button', { name: 'Update my price' })).toBeDisabled();
  await expect(dialog.getByLabel('How many employees do you have?')).toHaveValue('3');

  // A priceable count makes it saveable again.
  await dialog.getByLabel('How many employees do you have?').fill('4');
  await expect(dialog.getByRole('button', { name: 'Update my price' })).toBeEnabled();
});

test('the error summary shrinks as each field is fixed', async ({ page }) => {
  await page.goto('/?reset=1');
  await page.getByLabel('What does your business do?').fill('Bakery');
  await page.getByRole('button', { name: 'Continue to your business' }).click();
  await expect(page).toHaveURL(/\/quote\/business$/);
  await page.getByRole('button', { name: 'Continue to cover' }).click();
  const summary = page.locator('main [role=alert]');
  await expect(summary).toContainText('There are 8 problems');
  await page.getByLabel('Business name').fill('Willow Bakery');
  await expect(summary).toContainText('There are 7 problems');
  // Typing doesn't pull focus back to the summary.
  await expect(page.getByLabel('Business name')).toBeFocused();
});

test('the quote-so-far card only shows answers that are valid', async ({ page }) => {
  await page.goto('/?reset=1');
  await page.getByLabel('What does your business do?').fill('Bakery');
  await page.getByRole('button', { name: 'Continue to your business' }).click();
  await page.goto('/quote/activity');
  for (const path of ['activity', 'business', 'cover']) {
    await expect(page).toHaveURL(new RegExp(`/quote/${path}$`));
    const fill = page.getByRole('button', { name: 'Fill this step with story answers' });
    if (!(await fill.isVisible())) await page.getByRole('button', { name: /Demo controls/ }).click();
    await fill.click();
    await page.getByRole('button', { name: /^(Continue|Check your answers)/ }).click();
  }
  await expect(page).toHaveURL(/\/quote\/details$/);
  await page.getByLabel('How many employees do you have?').fill('2.5');
  await expect(page.getByText('2.5', { exact: true })).toHaveCount(0);
  await page.getByLabel('How many employees do you have?').fill('2');
  await expect(page.getByText('2', { exact: true }).first()).toBeVisible();
});

test('an edit after accepting explains why the quote must be accepted again', async ({ page }) => {
  await quoteWithTwoEmployees(page);
  await page.getByRole('checkbox', { name: /accept this quote/ }).check();
  await page.getByRole('button', { name: 'Accept and continue to payment' }).click();
  await expect(page).toHaveURL(/\/buy\/checkout$/);
  await page.goto('/quote/review');
  await expect(page.getByRole('checkbox', { name: /accept this quote/ })).toBeChecked();
  await page.getByRole('button', { name: 'Change answers' }).click();
  const dialog = page.getByRole('dialog', { name: 'Your answers' });
  await dialog.getByLabel('Town or city').fill('Bath');
  await dialog.getByRole('button', { name: 'Save my changes' }).click();
  await expect(page.getByText(/Please check and accept your quote again/)).toBeVisible();
  await expect(page.getByRole('checkbox', { name: /accept this quote/ })).not.toBeChecked();
  // Checkout can't be reached until the new version is accepted.
  await page.goto('/buy/checkout');
  await expect(page).toHaveURL(/\/quote\/review$/);
});

test('saved data under the old brand name is moved over and removed on load', async ({ page }) => {
  await page.goto('/?reset=1');
  await page.evaluate(() => localStorage.setItem('bright-spell-demo-v1', '{}'));
  await page.reload();
  await expect.poll(() => page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('bright-spell')))).toEqual([]);
});

test('validation keeps entries and explains the employee count', async ({ page }) => {
  await page.goto('/?reset=1');
  await page.getByRole('button', { name: 'Continue to your business' }).click();
  await expect(page.locator('main [role=alert]')).toContainText('Tell us what your business does.');
  await page.getByLabel('What does your business do?').fill('Bakery');
  await page.getByRole('button', { name: 'Continue to your business' }).click();
  await expect(page).toHaveURL(/\/quote\/business$/);
  await page.getByLabel('Email').fill('not-an-email');
  await page.getByRole('button', { name: 'Continue to cover' }).click();
  await expect(page.locator('main [role=alert]')).toContainText('Enter an email address like name@example.com.');
  await expect(page.getByLabel('Email')).toHaveValue('not-an-email');
});

test('recalculation failure marks the price out of date and blocks buying until retried', async ({ page }) => {
  await quoteWithTwoEmployees(page);
  await page.goto('/quote/review?fail=recalc');
  await changeEmployeesTo(page, '4');
  await expect(page.getByText('This price is out of date.')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('button', { name: 'Accept and continue to payment' })).toBeDisabled();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText('£82', { exact: true })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('button', { name: 'Accept and continue to payment' })).toBeEnabled();
});

test('a declined card keeps the quote and details, and the retry pays once', async ({ page }) => {
  await quoteWithTwoEmployees(page);
  await page.getByRole('checkbox', { name: /accept this quote/ }).check();
  await page.getByRole('button', { name: 'Accept and continue to payment' }).click();
  await page.getByLabel('Name on card').fill('Alex Morgan');
  await page.getByLabel('Card number').fill('4000 0000 0000 0002');
  await page.getByLabel('Expiry').fill('12/28');
  await page.getByLabel('Security code').fill('123');
  await page.getByRole('button', { name: 'Pay £65 and start cover' }).click();
  await expect(page.locator('main [role=alert]')).toContainText('declined', { timeout: 15_000 });
  await expect(page.getByLabel('Expiry')).toHaveValue('12 / 28');
  await page.getByLabel('Card number').fill('4242 4242 4242 4242');
  await page.getByRole('button', { name: 'Try again: pay £65' }).click();
  await expect(page).toHaveURL(/\/buy\/confirmation$/, { timeout: 15_000 });
});

test('quote generation failure keeps answers and retries the same quote', async ({ page }) => {
  await page.goto('/?reset=1');
  await page.goto('/quote/activity?fail=quote');
  await page.getByRole('button', { name: /Demo controls/ }).waitFor();
  await page.goto('/quote/activity');
  // Fill quickly using the demo control on each step.
  for (const path of ['activity', 'business', 'cover', 'details']) {
    await expect(page).toHaveURL(new RegExp(`/quote/${path}$`));
    const panel = page.getByRole('button', { name: 'Fill this step with story answers' });
    if (!(await panel.isVisible())) await page.getByRole('button', { name: /Demo controls/ }).click();
    await panel.click();
    await page.getByRole('button', { name: /^(Continue|Check your answers)/ }).click();
  }
  await page.getByRole('button', { name: 'Get my price' }).click();
  await expect(page.getByRole('heading', { name: /We couldn.t work out your price/ })).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page).toHaveURL(/\/quote\/review$/, { timeout: 15_000 });
  await expect(page.getByText('£65', { exact: true })).toBeVisible();
});
