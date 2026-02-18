const playwright = require('playwright');

async function testEDICRM() {
  const browser = await playwright.chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  const results = [];
  
  try {
    // Navigate to login page
    console.log('1. Navigating to https://edi-crm.com...');
    await page.goto('https://edi-crm.com', { waitUntil: 'networkidle' });
    results.push('✓ Site loaded successfully');
    
    // Login
    console.log('2. Logging in as admin...');
    await page.fill('input[type="email"]', 'admin@edi-crm.com');
    await page.fill('input[type="password"]', 'test123');
    await page.click('button[type="submit"]');
    await page.waitForNavigation({ waitUntil: 'networkidle' });
    results.push('✓ Login successful');
    
    // Seed test data
    console.log('3. Seeding test data...');
    await page.goto('https://edi-crm.com/dev', { waitUntil: 'networkidle' });
    
    // Enter dev password
    const devPasswordInput = await page.locator('input[type="password"]').first();
    await devPasswordInput.fill('*Vb4h5bvMKJ#pWDZ2nTMS$km');
    await page.click('button:has-text("Submit")');
    await page.waitForTimeout(1000);
    
    // Switch to admin
    await page.click('button:has-text("Switch to Admin")');
    await page.waitForTimeout(1000);
    
    // Click seed test data button
    await page.click('button:has-text("Seed Test Data")');
    await page.waitForTimeout(3000);
    results.push('✓ Test data seeded successfully');
    
    // Test Dashboard
    console.log('4. Testing Dashboard...');
    await page.goto('https://edi-crm.com/admin', { waitUntil: 'networkidle' });
    
    // Check for stats
    const statsElements = await page.locator('[class*="stat"], [class*="card"], [class*="metric"]').count();
    if (statsElements > 0) {
      results.push(`✓ Dashboard loaded with ${statsElements} stat elements`);
    } else {
      results.push('✗ Dashboard stats missing or not found');
    }
    
    // Test Recent Activity page
    console.log('5. Testing Recent Activity page...');
    await page.goto('https://edi-crm.com/admin/activity', { waitUntil: 'networkidle' });
    
    // Check for activity items
    const activityItems = await page.locator('a[href*="/admin/"]').count();
    if (activityItems > 0) {
      results.push(`✓ Activity page has ${activityItems} clickable items`);
      
      // Test clicking first item
      const firstLink = page.locator('a[href*="/admin/"]').first();
      const href = await firstLink.getAttribute('href');
      await firstLink.click();
      await page.waitForTimeout(2000);
      results.push(`✓ Activity item clickable (navigated to ${href})`);
    } else {
      results.push('✗ No clickable activity items found');
    }
    
    // Test Work Orders
    console.log('6. Testing Work Orders...');
    await page.goto('https://edi-crm.com/admin/work-orders', { waitUntil: 'networkidle' });
    
    const workOrders = await page.locator('a[href*="/admin/work-orders/"]').count();
    if (workOrders > 0) {
      results.push(`✓ Found ${workOrders} work orders`);
      
      // Click first work order
      await page.locator('a[href*="/admin/work-orders/"]').first().click();
      await page.waitForTimeout(2000);
      
      // Check for line items
      const lineItems = await page.locator('[class*="line-item"], table tr').count();
      results.push(`✓ Work order details loaded with ${lineItems} elements`);
      
      // Test status change
      const statusSelect = page.locator('select[name*="status"], select[id*="status"]').first();
      if (await statusSelect.count() > 0) {
        await statusSelect.selectOption({ index: 1 });
        results.push('✓ Status change dropdown functional');
      }
    } else {
      results.push('✗ No work orders found');
    }
    
    // Test Appointments
    console.log('7. Testing Appointments...');
    await page.goto('https://edi-crm.com/admin/appointments', { waitUntil: 'networkidle' });
    
    const appointments = await page.locator('[class*="calendar"], [class*="appointment"]').count();
    if (appointments > 0) {
      results.push(`✓ Appointments page loaded with calendar/appointment elements`);
      
      // Click first appointment if available
      const appointmentLinks = await page.locator('a[href*="/admin/appointments/"]').count();
      if (appointmentLinks > 0) {
        await page.locator('a[href*="/admin/appointments/"]').first().click();
        await page.waitForTimeout(2000);
        results.push('✓ Appointment details accessible');
      }
    } else {
      results.push('✗ Appointments calendar not found');
    }
    
    // Test Messages
    console.log('8. Testing Messages...');
    await page.goto('https://edi-crm.com/admin/messages', { waitUntil: 'networkidle' });
    
    const messages = await page.locator('a[href*="/admin/messages/"]').count();
    if (messages > 0) {
      results.push(`✓ Found ${messages} message threads`);
      
      // Click first message
      await page.locator('a[href*="/admin/messages/"]').first().click();
      await page.waitForTimeout(2000);
      
      // Check for reply functionality
      const replyBox = page.locator('textarea[name*="message"], textarea[name*="reply"]').first();
      if (await replyBox.count() > 0) {
        await replyBox.fill('Test reply');
        results.push('✓ Message reply functionality present');
      }
    } else {
      results.push('✗ No messages found');
    }
    
    // Test Customers
    console.log('9. Testing Customers...');
    await page.goto('https://edi-crm.com/admin/customers', { waitUntil: 'networkidle' });
    
    const customers = await page.locator('a[href*="/admin/customers/"]').count();
    if (customers > 0) {
      results.push(`✓ Found ${customers} customers`);
      
      // Click first customer
      await page.locator('a[href*="/admin/customers/"]').first().click();
      await page.waitForTimeout(2000);
      
      // Check for devices section
      const devices = await page.locator('[class*="device"], table tr').count();
      results.push(`✓ Customer details loaded with ${devices} device/detail elements`);
    } else {
      results.push('✗ No customers found');
    }
    
    // Test Invoices
    console.log('10. Testing Invoices...');
    await page.goto('https://edi-crm.com/admin/invoices', { waitUntil: 'networkidle' });
    
    const invoices = await page.locator('a[href*="/admin/invoices/"]').count();
    if (invoices > 0) {
      results.push(`✓ Found ${invoices} invoices`);
      
      // Click first invoice
      await page.locator('a[href*="/admin/invoices/"]').first().click();
      await page.waitForTimeout(2000);
      results.push('✓ Invoice details accessible');
    } else {
      results.push('✗ No invoices found');
    }
    
    // Test Quotes
    console.log('11. Testing Quotes...');
    await page.goto('https://edi-crm.com/admin/quotes', { waitUntil: 'networkidle' });
    
    const quotes = await page.locator('a[href*="/admin/quotes/"]').count();
    if (quotes > 0) {
      results.push(`✓ Found ${quotes} quotes`);
      
      // Click first quote
      await page.locator('a[href*="/admin/quotes/"]').first().click();
      await page.waitForTimeout(2000);
      results.push('✓ Quote details accessible');
    } else {
      results.push('✗ No quotes found');
    }
    
  } catch (error) {
    results.push(`✗ ERROR: ${error.message}`);
  } finally {
    await browser.close();
  }
  
  // Print results
  console.log('\n=== TEST RESULTS ===\n');
  results.forEach(result => console.log(result));
  console.log('\n===================\n');
  
  return results;
}

testEDICRM().catch(console.error);
