import {test,expect} from '@playwright/test';
test('narrativa V11, marca de duas linhas, indicador e transição de rotas',async({page})=>{
 await page.setViewportSize({width:1366,height:768});await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/');
 await expect(page.getByRole('button',{name:'THENWHOVEN ANTERIORIDADE — início'})).toBeVisible();
 await expect(page.locator('.tw-nav-indicator')).toHaveAttribute('data-positioned','true');
 await expect(page.locator('.tw-story')).toHaveAttribute('data-chapter','1');
 await page.locator('.tw-story').evaluate(el=>window.scrollTo({top:el.offsetTop+(el.getBoundingClientRect().height-innerHeight)*.42,behavior:'instant'}));
 await expect(page.locator('.tw-story')).toHaveAttribute('data-chapter','2');await expect.poll(()=>page.locator('.tw-story').evaluate(el=>Number(el.style.getPropertyValue('--tw-mark-side')))).toBeGreaterThan(.7);
 await page.locator('.tw-story').evaluate(el=>window.scrollTo({top:el.offsetTop+(el.getBoundingClientRect().height-innerHeight)*.67,behavior:'instant'}));
 await expect(page.locator('.tw-story')).toHaveAttribute('data-chapter','3');await expect.poll(()=>page.locator('.tw-story').evaluate(el=>Number(el.style.getPropertyValue('--tw-mark-side')))).toBeLessThan(-.7);await page.locator('.tw-story').evaluate(el=>window.scrollTo({top:el.offsetTop+(el.getBoundingClientRect().height-innerHeight)*.95,behavior:'instant'}));await expect(page.locator('.tw-story')).toHaveAttribute('data-chapter','4');await expect.poll(()=>page.locator('.tw-story').evaluate(el=>Number(el.style.getPropertyValue('--tw-mark-side')))).toBeGreaterThan(.7);
 await page.getByRole('navigation',{name:'Principal'}).getByRole('button',{name:'Certificar',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Criar registro'})).toBeVisible();
 await expect(page.locator('html')).not.toHaveAttribute('data-tw-route-motion','native');
 await expect(page.getByRole('button',{name:'Certificar',exact:true})).toHaveAttribute('aria-current','page');
});
