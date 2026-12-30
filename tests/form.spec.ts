import { expect, test, type Page } from '@playwright/test';

function form(page: Page) {
    return {
        text: page.getByLabel('Текст'),
        number: page.getByLabel('Число'),
        submit: page.getByRole('button', { name: 'Отправить' }),
        result: page.getByRole('region', { name: 'Отправленные данные' }),
    };
}

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

test('первая отправка показывает обе ошибки без предварительного ввода', async ({
    page,
}) => {
    const { text, number, submit, result } = form(page);
    await expect(text).toHaveAttribute('aria-invalid', 'false');
    await expect(number).toHaveAttribute('aria-invalid', 'false');

    await submit.click();
    await expect(text).toHaveAccessibleDescription(/\S/);
    await expect(number).toHaveAccessibleDescription(/\S/);
    await expect(result).toHaveCount(0);
});

test('до отправки видна только ошибка посещённого поля', async ({ page }) => {
    const { text, number } = form(page);
    await text.focus();
    await text.blur();
    await expect(text).toHaveAccessibleDescription(/\S/);
    await expect(number).toHaveAttribute('aria-invalid', 'false');
});

test('после очистки и повторной отправки видны обе ошибки', async ({
    page,
}) => {
    const { text, number, submit, result } = form(page);
    await submit.click();
    await text.fill('Пример');
    await number.fill('7');
    await text.clear();
    await number.clear();
    await submit.click();

    await expect(text).toHaveAccessibleDescription(/\S/);
    await expect(number).toHaveAccessibleDescription(/\S/);
    await expect(result).toHaveCount(0);
});

test('пробелы отклоняются, правильный текст и ноль проходят', async ({
    page,
}) => {
    const { text, number, submit, result } = form(page);
    await text.fill('   ');
    await number.fill('0');
    await submit.click();
    await expect(text).toHaveAttribute('aria-invalid', 'true');
    await expect(number).toHaveAttribute('aria-invalid', 'false');
    await expect(result).toHaveCount(0);

    await text.fill('Пример');
    await expect(text).toHaveAttribute('aria-invalid', 'false');
    await submit.click();
    await expect(result.locator('strong')).toHaveText(['Пример', '0']);
});

test('при отправке по Enter пустое число не превращается в ноль', async ({
    page,
}) => {
    const { text, number, result } = form(page);
    await text.fill('Пример');
    await number.clear();
    await number.press('Enter');

    await expect(number).toHaveAccessibleDescription(/\S/);
    await expect(text).toHaveAttribute('aria-invalid', 'false');
    await expect(result).toHaveCount(0);
});
