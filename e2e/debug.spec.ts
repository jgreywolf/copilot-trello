import { test, expect } from '@playwright/test';

test('debug - test board navigation and add card flow', async ({ page }) => {
  // Listen for console messages and errors
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', error => console.log('PAGE ERROR:', error.message));
  page.on('requestfailed', req => console.log('REQUEST FAILED:', req.url(), req.failure()?.errorText));
  
  await page.goto('/');
  
  console.log('=== CHECKING MAIN PAGE ===');
  const h1Text = await page.locator('h1').textContent();
  console.log('H1 text:', h1Text);
  
  // Check if there are any board buttons/links
  const boardButtons = page.locator('button, a');
  const buttonCount = await boardButtons.count();
  console.log('Total buttons/links on page:', buttonCount);
  
  if (buttonCount > 0) {
    // Try to get the text of all buttons/links
    for (let i = 0; i < buttonCount; i++) {
      const buttonText = await boardButtons.nth(i).textContent();
      console.log(`Button/Link ${i}: "${buttonText}"`);
    }
    
    // Look for the Board 1 link specifically
    let boardButtonIndex = -1;
    for (let i = 0; i < buttonCount; i++) {
      const buttonText = await boardButtons.nth(i).textContent();
      console.log(`Button/Link ${i}: "${buttonText}"`);
      if (buttonText && buttonText.includes('Board 1')) {
        boardButtonIndex = i;
        // Check the href attribute
        const href = await boardButtons.nth(i).getAttribute('href');
        console.log(`Board 1 link href: ${href}`);
        break;
      }
    }
    
    if (boardButtonIndex >= 0) {
      console.log(`=== CLICKING BOARD BUTTON/LINK ${boardButtonIndex} FOR BOARD 1 ===`);
      
      // Use page.waitForURL to properly wait for navigation
      const navigationPromise = page.waitForURL('**/board/**', { timeout: 5000 });
      await boardButtons.nth(boardButtonIndex).click();
      
      try {
        await navigationPromise;
        console.log('Navigation successful!');
      } catch (e) {
        console.log('Navigation failed or timed out');
      }
      
      console.log('=== AFTER NAVIGATION ===');
      const currentUrl = page.url();
      console.log('Current URL:', currentUrl);
      
      const newH1 = await page.locator('h1').textContent();
      console.log('New H1 text:', newH1);
      
      // Check if add-card button exists
      const addCardButtons = page.locator('button[data-testid="add-card"]');
      const addCardCount = await addCardButtons.count();
      console.log('Add card buttons found:', addCardCount);
      
      if (addCardCount > 0) {
        console.log('=== TESTING ADD CARD ===');
        await addCardButtons.first().click();
        await page.waitForTimeout(2000); // Increased timeout
        
        const cardTitleInput = page.locator('input[data-testid="card-title"]');
        const inputExists = await cardTitleInput.count();
        console.log('Card title input found:', inputExists);
        
        if (inputExists > 0) {
          console.log('Add card functionality is working!');
        } else {
          console.log('Add card form did not appear - trying alternative click method');
          
          // Try using force click
          await addCardButtons.first().click({ force: true });
          await page.waitForTimeout(1000);
          
          const inputExists2 = await cardTitleInput.count();
          console.log('Card title input after force click:', inputExists2);
          
          if (inputExists2 === 0) {
            // Check if there are any console errors and form state
            const addCardForms = page.locator('.add-card-form');
            const formCount = await addCardForms.count();
            console.log('Add card forms found:', formCount);
            
            // Take a screenshot for debugging
            await page.screenshot({ path: 'debug-add-card.png', fullPage: true });
            console.log('Screenshot saved as debug-add-card.png');
          }
        }
      }
    } else {
      console.log('No board buttons found, only create button');
    }
  }
});
