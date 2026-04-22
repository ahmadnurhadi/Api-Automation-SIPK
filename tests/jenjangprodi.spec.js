const { test, expect } = require('@playwright/test');

test.describe('API Testing - Jenjang Prodi', () => {
  const ENDPOINT = '/sipk/jenjang-prodi';
  // Catatan: Sebaiknya baseURL dikonfigurasi di playwright.config.js
  const FULL_URL = `http://117.53.144.150:3018${ENDPOINT}`;

  test('Positive Test: Harus mengembalikan data jenjang prodi dengan benar', async ({ request }) => {
    // 1. Kirim request GET
    const response = await request.get(FULL_URL);

    // 2. Validasi HTTP Status Code
    expect(response.status()).toBe(200);
    expect(response.ok()).toBeTruthy();

    // 3. Validasi Headers
    expect(response.headers()['content-type']).toContain('application/json');

    const responseBody = await response.json();

    // 4. Validasi Root Structure (Meta Data)
    expect(responseBody).toMatchObject({
      isSuccess: true,
      statusCode: 200,
      responseMessage: 'success'
    });

    // 5. Validasi Objek Data & Pagination
    const data = responseBody.data;
    expect(data).toBeDefined();
    expect(data.limit).toBe(10);
    expect(data.total).toBe(3);
    expect(data.count).toBe(3);

    // 6. Validasi Integritas Array Rows
    expect(Array.isArray(data.rows)).toBe(true);
    expect(data.rows.length).toBe(3);

    // Memastikan isi data sesuai dengan spesifikasi
    const expectedData = [
      { id: 1, name: 'Sarjana' },
      { id: 2, name: 'Diploma IV' },
      { id: 3, name: 'Diploma III' }
    ];

    expect(data.rows).toEqual(expect.arrayContaining(expectedData));

    // 7. Data Type & Schema Validation per Item
    data.rows.forEach((item) => {
      expect(item).toMatchObject({
        id: expect.any(Number),
        name: expect.any(String)
      });
      expect(item.name.length).toBeGreaterThan(0);
    });
  });

  test('Negative Test: Method Not Allowed (POST)', async ({ request }) => {
    // Mengirim POST ke endpoint yang seharusnya GET
    const response = await request.post(FULL_URL);
    
    // Tergantung implementasi backend, biasanya mengembalikan 405 atau 404
    // Jika API ini tidak menghandle method error, test ini membantu mendeteksi celah keamanan/bug
    expect(response.status()).not.toBe(200);
  });

  test('Performance Test: Response time di bawah 1 detik', async ({ request }) => {
    const start = Date.now();
    await request.get(FULL_URL);
    const end = Date.now();
    
    const duration = end - start;
    console.log(`Response time: ${duration}ms`);
    
    expect(duration).toBeLessThan(1000);
  });
});
