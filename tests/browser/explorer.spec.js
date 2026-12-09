import {test,expect} from '@playwright/test';
import {spawn} from 'node:child_process';
import {createApi} from '../../api/server.mjs';
import {auditFixture} from '../../api/audit-fixture.mjs';
let target,client,admin,children=[];
test.beforeEach(async()=>{
  const allowedOrigins=new Set();target=createApi({initialize:auditFixture,allowedOrigins});await new Promise(r=>target.server.listen(0,'127.0.0.1',r));const api=`http://127.0.0.1:${target.server.address().port}`;
  async function web(app){const c=spawn(process.execPath,['scripts/web.mjs',app],{env:{...process.env,PORT:'0',API_URL:api,DEMO_LOOPBACK:'1'},stdio:['ignore','pipe','pipe']});children.push(c);return new Promise((resolve,reject)=>{c.on('error',reject);c.on('exit',code=>reject(Error(`Proxy ${app} arrêté ${code}`)));c.stdout.on('data',data=>{const m=String(data).match(/sur (\d+)/);if(m)resolve(`http://127.0.0.1:${m[1]}`);});});}
  client=await web('client');admin=await web('admin');allowedOrigins.add(client);allowedOrigins.add(admin);
});
test.afterEach(async()=>{children.forEach(c=>c.kill());children=[];if(target)await new Promise(r=>target.server.close(r));});
async function settled(page) {
  await expect(page.locator('#explorer-catalogue')).toHaveAttribute('aria-busy','false');
  await expect(page.locator('.explorer-home')).not.toHaveAttribute('data-identity','loading');
  await page.evaluate(()=>document.fonts.ready);
}
for(const width of [320,390,1440])test(`Explorer: visiteur, photo locale et géométrie à ${width}px`,async({page},info)=>{
  const external=[],errors=[];page.on('request',r=>{if(new URL(r.url()).origin!==client)external.push(r.url());});page.on('pageerror',e=>errors.push(e.message));
  await page.setViewportSize({width,height:width===1440?900:844});await page.goto(client);await settled(page);
  const historicalCard=page.locator('#explorer-cards [data-vehicle-id="v1"]');
  const image=historicalCard.locator('img'),form=page.getByRole('form',{name:'Rechercher un véhicule'});
  const hero=page.locator('.explorer-hero-photo img');
  await expect(hero).toHaveJSProperty('currentSrc',client+'/assets/v32/editorial/route-guadeloupe-'+(width===1440?'1440':'720')+'.webp');
  await expect(hero).toHaveCSS('object-position',width===1440?'60% 78%':'64% 50%');
  await expect(hero).toHaveAttribute('fetchpriority','high');
  const dial=page.getByRole('link',{name:/Modèle de démonstration Renault Clio/});
  await expect(dial).toHaveAttribute('href','/vehicle/v3');
  await expect(page.locator('.explorer-credit')).toHaveAttribute('href','/assets/v32/credits.html#photo-49');
  if(width===1440){
    expect((await page.locator('.explorer-hero').boundingBox()).height).toBeCloseTo(690,0);
    expect((await form.boundingBox()).width).toBeCloseTo(1060,0);
  }
  if(width===390) {
    const bar=await page.locator('.bottom-nav').boundingBox();
    const cta=await form.getByRole('button').boundingBox();
    const feature=await dial.boundingBox();
    expect(cta.y+cta.height).toBeLessThan(feature.y);
    expect(feature.y+feature.height).toBeLessThan(bar.y);
    const from=await form.locator('.explorer-date').first().boundingBox();
    const until=await form.locator('.explorer-date').last().boundingBox();
    expect(from.y).toBe(until.y);
    expect(from.x+from.width).toBeLessThan(until.x);
  }
  for (const control of await form.locator('input,button').all()) {
    const {width,height}=await control.boundingBox();
    expect(Math.min(width,height)).toBeGreaterThanOrEqual(44);
  }
  await hero.evaluate(img=>img.decode());
  if (width!==320) await info.attach(`Accueil V3.2 · ${width}px`,{body:await page.screenshot({animations:'disabled'}),contentType:'image/png'});
  await image.scrollIntoViewIfNeeded();
  await expect.poll(()=>image.evaluate(i=>i.complete && i.naturalWidth>0)).toBe(true);await expect(image).toHaveJSProperty('currentSrc',client+'/assets/vehicles/citadine-verte-avant-420.webp');
  await expect(image).toHaveAttribute('loading','lazy');await expect(image).toHaveAttribute('fetchpriority','auto');await expect(page.getByText('Photos de démonstration',{exact:true})).toBeVisible();
  const geometry=await image.evaluate(el=>{const i=el.getBoundingClientRect();return{overflow:document.documentElement.scrollWidth-innerWidth,image:i.toJSON(),title:getComputedStyle(document.querySelector('h1')).fontFamily};});
  expect(geometry.overflow).toBeLessThanOrEqual(1);expect(geometry.title).toContain('Lora');
  expect(geometry.image.width/geometry.image.height).toBeCloseTo(16/10,2);
  const apiVehicles=await (await page.request.get(client+'/api/v1/vehicles')).json(),v=apiVehicles.find(item=>item.id==='v1');
  await expect(historicalCard).toContainText(v.name);await expect(historicalCard).toContainText(v.city);
  await expect(historicalCard.locator('.price')).toContainText(new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(v.price));
  const asset=await page.request.get(client+'/assets/vehicles/citadine-verte-avant-420.webp');expect(asset.headers()['content-type']).toContain('image/webp');
  await expect(form.getByRole('button',{name:'Trouver une voiture',exact:true})).toBeEnabled();
  expect(external).toEqual([]);expect(errors).toEqual([]);
});

test('Explorer: clavier, dates conservées et reprise du format historique',async({page})=>{
  await page.goto(client);await settled(page);const form=page.getByRole('form',{name:'Rechercher un véhicule'}),q=form.getByLabel('Lieu de remise'),from=form.getByLabel('Départ'),until=form.getByLabel('Retour');
  await q.fill('Gosier');await from.fill('2027-06-10T09:00');await q.press('Enter');await expect(form.getByRole('alert')).toContainText('Indiquez le départ et le retour');await expect(q).toHaveValue('Gosier');await expect(from).toHaveValue('2027-06-10T09:00');await expect(from).toHaveAttribute('aria-describedby','explorer-timezone '+await form.getByRole('alert').getAttribute('id'));
  await until.fill('2027-06-09T09:00');await q.press('Enter');await expect(form.getByRole('alert')).toContainText('doit suivre le départ');
  await until.fill('2027-06-14T09:00');await q.press('Enter');await page.waitForURL(/\/search\?/);await expect(page.getByRole('heading',{name:'Trouvez votre prochaine voiture.',exact:true})).toBeVisible();
  const params=new URL(page.url()).searchParams;expect(params.get('from')).toBe('2027-06-10');expect(params.get('until')).toBe('2027-06-14');expect(params.get('q')).toBe('Gosier');
  const stored=await page.evaluate(()=>localStorage.getItem('recent-search'));expect(stored).toContain('from=2027-06-10');
  await page.goto(client);await settled(page);const resume=page.getByRole('link',{name:'Reprendre ma dernière recherche',exact:true});await expect(resume).toHaveAttribute('href',stored);await resume.click();await page.waitForURL(/\/search\?/);expect(new URL(page.url()).searchParams.get('until')).toBe('2027-06-14');
  await page.getByRole('link',{name:/Peugeot 208/}).click();await expect(page.getByRole('heading',{name:/Peugeot 208/})).toBeVisible();await page.goBack();await expect(page.getByRole('heading',{name:'Trouvez votre prochaine voiture.',exact:true})).toBeVisible();expect(new URL(page.url()).searchParams.get('from')).toBe('2027-06-10');
});

test('Explorer: session et catalogue lents ne remplacent ni saisie ni menu',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.request.post(client+'/api/v1/session',{data:{persona:'audit-r02'}});
  let releaseMe,releaseVehicles;const meGate=new Promise(r=>releaseMe=r),vehiclesGate=new Promise(r=>releaseVehicles=r);
  await page.route('**/api/v1/me',async route=>{await meGate;await route.continue().catch(()=>{});});
  await page.route('**/api/v1/vehicles',async route=>{await vehiclesGate;await route.continue().catch(()=>{});});
  try{
    await page.goto(client,{waitUntil:'commit'});const form=page.getByRole('form',{name:'Rechercher un véhicule'});await expect(form).toBeVisible();await expect(page.locator('#explorer-catalogue')).toHaveAttribute('aria-busy','true');
    await form.getByLabel('Lieu de remise').fill('Gosier');const before=(await page.locator('#explorer-cards').boundingBox()).height;
    await page.getByRole('button',{name:'Ouvrir le menu',exact:true}).click();const dialog=page.getByRole('dialog',{name:'Menu',exact:true});await expect(dialog).toBeVisible();
    releaseMe();await expect(page.locator('.explorer-home')).toHaveAttribute('data-identity','ready');await expect(dialog).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByRole('button',{name:'Ouvrir le menu',exact:true})).toBeFocused();await expect(form.getByLabel('Lieu de remise')).toHaveValue('Gosier');
    releaseVehicles();await settled(page);await expect(form.getByLabel('Lieu de remise')).toHaveValue('Gosier');const after=(await page.locator('#explorer-cards').boundingBox()).height;expect(Math.abs(after-before)).toBeLessThanOrEqual(2);
  }finally{releaseMe();releaseVehicles();}
});

test('Explorer: recherche utilisable avant la fin du chargement du catalogue',async({page})=>{
  let release;const gate=new Promise(r=>release=r);await page.route('**/api/v1/vehicles',async route=>{await gate;await route.continue().catch(()=>{});});
  try{await page.goto(client,{waitUntil:'commit'});const q=page.getByLabel('Lieu de remise');await q.fill('Gosier');await q.press('Enter');await page.waitForURL(/\/search\?/);await expect(page.getByRole('heading',{name:'Trouvez votre prochaine voiture.',exact:true})).toBeVisible();expect(new URL(page.url()).searchParams.get('q')).toBe('Gosier');}
  finally{release();}
});

test('Explorer: vide et erreur gardent recherche, liens et reprise sans perte de saisie',async({page})=>{
  let mode='empty';await page.route('**/api/v1/vehicles',async route=>{if(mode==='empty')await route.fulfill({json:[]});else if(mode==='error')await route.fulfill({status:503,json:{error:'Réseau de recette indisponible.'}});else await route.continue();});
  await page.goto(client);await settled(page);await expect(page.getByRole('heading',{name:'Aucun véhicule ici',exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Trouver une voiture',exact:true})).toBeEnabled();
  mode='error';await page.route('**/api/v1/me',route=>route.abort());await page.reload();await settled(page);await expect(page.getByRole('heading',{name:'Impossible de charger le catalogue',exact:true})).toBeVisible();await page.getByLabel('Lieu de remise').fill('Gosier');await expect(page.locator('.explorer-error a[href="/demo"]')).toBeVisible();
  await expect(page.locator('.explorer-home')).toHaveAttribute('data-identity','unavailable');mode='ready';await page.unroute('**/api/v1/me');await page.getByRole('button',{name:'Réessayer le catalogue',exact:true}).click();await settled(page);await expect(page.getByLabel('Lieu de remise')).toHaveValue('Gosier');await expect(page.getByRole('heading',{name:'Peugeot 208',exact:true})).toBeVisible();await expect(page.locator('#explorer-featured-title')).toBeFocused();await expect(page.locator('.explorer-home')).toHaveAttribute('data-identity','anonymous');
});

test('Explorer: stockage refusé et photo en erreur utilisent un repli local',async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{configurable:true,get(){throw new DOMException('Storage unavailable','SecurityError');}}));
  await page.route('**/assets/vehicles/*.webp',route=>route.abort());await page.goto(client);await settled(page);
  const image=page.locator('#explorer-cards [data-vehicle-id="v1"] img');await image.scrollIntoViewIfNeeded();await expect(image).toHaveAttribute('src','/assets/car-sage.svg');await expect(image).not.toHaveAttribute('srcset',/.+/);await expect.poll(()=>image.evaluate(i=>i.complete && i.naturalWidth>0)).toBe(true);await expect(image).toHaveJSProperty('currentSrc',client+'/assets/car-sage.svg');await expect(page.getByText('Photo indisponible · illustration fictive',{exact:true})).toBeVisible();await expect(page.getByRole('link',{name:'Reprendre ma dernière recherche',exact:true})).toHaveCount(0);
  await page.route('**/assets/v32/demo/clio-avant-*.webp',route=>route.fulfill({status:404}));
  await page.getByLabel('Lieu de remise').fill('Gosier');await page.getByLabel('Lieu de remise').press('Enter');await page.waitForURL(/\/search\?/);await expect(page.getByRole('heading',{name:'Trouvez votre prochaine voiture.',exact:true})).toBeVisible();await expect(page.locator('.catalogue-card[data-vehicle-id="v3"] img')).toHaveAttribute('src','/assets/car-blue.svg');
  await expect(page.locator('.catalogue-card[data-vehicle-id="v3"]').getByRole('status')).toHaveText('Photo indisponible · illustration fictive');
});

test('V3.2: heure locale, validation mobile et recherche avec décalage Guadeloupe', async ({page},info) => {
  await page.setViewportSize({width:320,height:690});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(client);
  await settled(page);
  const form=page.getByRole('form',{name:'Rechercher un véhicule'});
  const from=form.getByLabel('Départ',{exact:true});
  const until=form.getByLabel('Retour',{exact:true});
  await from.focus();
  await expect(from).toBeFocused();
  await expect(form.locator('.explorer-date').first()).toHaveCSS('outline-width','3px');
  await from.fill('2027-06-10T10:30');
  await form.getByRole('button').click();
  const error=form.getByRole('alert');
  await expect(error).toBeFocused();
  await expect(error).toContainText('Indiquez le départ et le retour');
  await expect(from).toHaveValue('2027-06-10T10:30');
  expect(await error.evaluate(el=>{
    const r=el.getBoundingClientRect();
    return el===document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
  })).toBe(true);
  await info.attach('Erreur de période à 320 px',{body:await page.screenshot(),contentType:'image/png'});
  await until.fill('2027-06-14T17:45');
  await expect(error).toBeHidden();
  await form.getByLabel('Lieu de remise').fill('Gosier');
  const request=page.waitForRequest(r=>new URL(r.url()).searchParams.has('start')&&new URL(r.url()).pathname==='/api/v1/vehicles');
  await form.getByRole('button').click();
  const apiParams=new URL((await request).url()).searchParams;
  expect(apiParams.get('start')).toBe('2027-06-10T10:30:00-04:00');
  expect(apiParams.get('end')).toBe('2027-06-14T17:45:00-04:00');
  const params=new URL(page.url()).searchParams;
  expect(params.get('from')).toBe('2027-06-10T10:30');
  expect(params.get('until')).toBe('2027-06-14T17:45');
});

test('V3.2: photo cassée et Clio absente gardent les destinations publiques', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.route('**/assets/v32/editorial/route-guadeloupe-*.webp',r=>r.fulfill({status:404}));
  await page.route('**/assets/v32/demo/clio-avant-480.webp',r=>r.fulfill({status:404}));
  await page.goto(client);
  await settled(page);
  await expect(page.locator('.explorer-hero-photo img')).toHaveAttribute('hidden','');
  await expect(page.locator('.explorer-hero')).toHaveCSS('background-color','rgb(16, 55, 49)');
  const dial=page.locator('#explorer-dial');
  await expect(dial.locator('img')).toHaveAttribute('hidden','');
  await expect(dial).toHaveAttribute('href','/vehicle/v3');
  await dial.click();
  await expect(page.getByRole('heading',{name:/Renault Clio/})).toBeVisible();

  await page.route('**/api/v1/vehicles',async route=>{
    const res=await route.fetch();
    await route.fulfill({json:(await res.json()).filter(v=>v.id!=='v3')});
  });
  await page.goto(client);
  await settled(page);
  await expect(dial).toHaveAttribute('href','/search');
  await expect(dial).toContainText('Explorer les véhicules');
  expect(await page.locator('#explorer-cards .catalogue-card').evaluateAll(cards=>cards.map(card=>card.dataset.vehicleId))).toEqual(['v2','v1','v4']);
  await dial.click();
  await expect(page.getByRole('heading',{name:'Trouvez votre prochaine voiture.',exact:true})).toBeVisible();
});

test('V3.2: les sections gardent leur ordre, les cartes du seed et les destinations réelles', async ({page},info)=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width:1440,height:900});
  await page.goto(client);
  await settled(page);
  const sections = page.locator('.explorer-home > section').filter({has:page.locator('h2')});
  expect(await sections.locator('h2').allTextContents()).toEqual([
    'Votre trajet, votre façon de rouler.','Des voitures à découvrir','Comment se passe une location ?',
    'La Guadeloupe, à votre rythme.','Consultez les détails avant de choisir.',
    'Vous avez une voiture à proposer ?','Questions fréquentes',
  ]);
  const cards = page.locator('#explorer-cards .catalogue-card');
  expect(await cards.evaluateAll(items=>items.map(card=>card.dataset.vehicleId))).toEqual(['v3','v2','v1']);
  expect(await cards.evaluateAll(items=>new Set(items.map(card=>card.getBoundingClientRect().y)).size)).toBe(1);
  await expect(page.locator('.explorer-steps li')).toHaveCount(5);
  await expect(page.locator('.explorer-steps li').last()).toContainText('confirme la récupération puis clôture');
  const editorial = page.getByRole('region',{name:'La Guadeloupe, à votre rythme.'});
  await expect(editorial.getByRole('img')).toHaveCount(4);
  expect(await editorial.getByRole('link',{name:/Chercher/}).evaluateAll(items=>items.map(a=>new URL(a.href).searchParams.get('q'))))
    .toEqual(['Petit-Bourg','Sainte-Anne','Deshaies']);
  await page.locator('.explorer-home img').evaluateAll(async images => {
    for(const img of images)img.loading='eager';
    await Promise.all(images.map(img=>img.decode()));
  });
  await info.attach('Accueil complet · 1440 px',{body:await page.screenshot({fullPage:true,animations:'disabled'}),contentType:'image/png'});

  await page.setViewportSize({width:320,height:844});
  expect(await cards.evaluateAll(items=>new Set(items.map(card=>card.getBoundingClientRect().x)).size)).toBe(1);
  expect(await page.locator('.explorer-shortcuts-grid a').evaluateAll(items=>new Set(items.map(a=>a.getBoundingClientRect().x)).size)).toBe(2);
  const footer=page.getByRole('contentinfo');
  await footer.getByRole('link',{name:'Fonctionnement',exact:true}).click();
  await expect(page).toHaveURL(/#fonctionnement$/);
  await expect(page.getByRole('heading',{name:'Comment se passe une location ?'})).toBeInViewport();
  await footer.getByRole('link',{name:'Questions fréquentes',exact:true}).click();
  await expect(page).toHaveURL(/#aide$/);
  const faq=page.getByRole('region',{name:'Questions fréquentes',exact:true});
  await expect(faq.getByRole('heading')).toBeInViewport();
  await expect(faq.locator('summary')).toHaveCount(4);
  const payment=faq.locator('details').filter({hasText:'Quand dois-je payer ?'});
  const question=payment.locator('summary');
  await question.focus();
  expect((await question.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await question.press('Enter');
  await expect(question).toBeFocused();
  await expect(payment.locator('p')).toBeVisible();
  const answer=await payment.locator('p').textContent();
  await faq.getByRole('link',{name:/Voir toutes les questions/}).click();
  await expect(page).toHaveURL(client+'/faq');
  await page.getByRole('button',{name:'Voir les autres questions',exact:true}).press('Enter');
  await expect(page.getByRole('button',{name:'Afficher moins de questions',exact:true})).toHaveAttribute('aria-expanded','true');
  await page.locator('summary').filter({hasText:'Quand dois-je payer ?'}).press('Enter');
  await expect(page.locator('.faq-item').filter({hasText:'Quand dois-je payer ?'}).locator('p')).toHaveText(answer);
});

test('V3.2: aéroport par commune, résultat vide et reprise sur le catalogue réel', async ({page})=>{
  await page.goto(client);
  await settled(page);
  const request=page.waitForRequest(r=>new URL(r.url()).pathname==='/api/v1/vehicles'&&new URL(r.url()).searchParams.has('q'));
  await page.getByRole('link',{name:/Près de l’aéroport.*Les Abymes/}).click();
  expect([...new URL((await request).url()).searchParams]).toEqual([['q','Les Abymes']]);
  await expect(page.getByRole('heading',{name:'Aucun véhicule ici',exact:true})).toBeVisible();
  await page.goBack();
  await settled(page);
  const resume=page.getByRole('link',{name:'Reprendre ma dernière recherche'});
  await expect(resume).toHaveAttribute('href','/search?q=Les+Abymes');
  await resume.click();
  await expect(page.getByRole('heading',{name:'Aucun véhicule ici',exact:true})).toBeVisible();
  await page.goto(client);
  const coast=page.getByRole('link',{name:/Chercher à Sainte-Anne/});
  await page.route('**/assets/v32/editorial/sainte-anne-caravelle-*.webp',r=>r.fulfill({status:404}));
  await page.reload();
  await coast.scrollIntoViewIfNeeded();
  await expect(page.locator('.explorer-story-tile').filter({has:coast}).getByRole('status')).toHaveText('Photo indisponible');
  await coast.click();
  await expect(page.getByRole('heading',{name:'Citroën C3',exact:true})).toBeVisible();
});

test('V3.2: la capacité propriétaire oriente l’action et une session en panne reste neutre', async ({page})=>{
  const action=page.locator('#explorer-owner a');
  await page.goto(client);
  await settled(page);
  await expect(action).toHaveAttribute('href','/owner/start');
  await page.request.post(client+'/api/v1/session',{data:{persona:'owner'}});
  await page.reload();
  await settled(page);
  await expect(action).toHaveText('Gérer mes véhicules');
  await expect(action).toHaveAttribute('href','/owner/vehicles');
  await action.click();
  await expect(page).toHaveURL(client+'/owner/vehicles');
  await page.route('**/api/v1/me',route=>route.abort());
  await page.goto(client);
  await settled(page);
  await expect(action).toHaveAttribute('href','/faq');
  await expect(page.locator('#explorer-account')).toContainText('Session non vérifiée');
  await expect(page.locator('#explorer-cards .catalogue-card')).toHaveCount(3);
});

test('V3.2: catalogue responsive avec médias locaux et crédits accessibles', async ({page,browser}, info) => {
 await page.setViewportSize({width:320,height:844});
 await page.goto(client+'/search');
 const modelCard = page.locator('.catalogue-card[data-vehicle-id="v3"]');
 const image = modelCard.locator('img');
 await modelCard.scrollIntoViewIfNeeded();
 await expect(image).toHaveJSProperty('currentSrc',client+'/assets/v32/demo/clio-avant-480.webp');
 await expect(image).toHaveCSS('object-fit','cover');
 const bounds = await image.boundingBox();
 expect(bounds.width / bounds.height).toBeCloseTo(16/10,2);
 await expect(image).toHaveAttribute('loading','lazy');
 await expect(modelCard.getByRole('status')).toHaveText('Photo illustrative du modèle');
 await expect(page.locator('.catalogue-card[data-vehicle-id="v1"] img')).toHaveAttribute('src', /citadine-verte/);
 await expect(page.locator('.catalogue-card[data-vehicle-id="v4"] img')).toHaveAttribute('src','/assets/car-coral.svg');
 const credit = page.getByRole('link',{name:'Crédits des photos',exact:true});
 await credit.focus();
 await expect(credit).toBeFocused();
 expect((await credit.boundingBox()).height).toBeGreaterThanOrEqual(44);
 await credit.press('Enter');
 await expect(page.getByRole('heading',{name:'Crédits des photos',exact:true})).toBeVisible();
 const hero = page.locator('#photo-49');
 await expect(hero).toContainText('artificiality');
 await expect(hero.getByRole('link',{name:/Licence CC BY-SA 2.0/})).toHaveAttribute('href','https://creativecommons.org/licenses/by-sa/2.0/');
 await expect(hero.getByRole('link',{name:/Publication originale/})).toHaveAttribute('href','https://www.flickr.com/photos/artificiality/23995408895/');
 expect(await page.evaluate(() => document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
 await page.getByRole('link',{name:'Retour à l’accueil'}).click();
 await settled(page);
 await page.setViewportSize({width:1440,height:900});
 await page.goto(client+'/search');
 await modelCard.scrollIntoViewIfNeeded();
 await expect(image).toHaveJSProperty('currentSrc',client+'/assets/v32/demo/clio-avant-480.webp');
 await info.attach('Catalogue · photos de modèles et série historique', {body:await page.screenshot(),contentType:'image/png'});

 const retina = await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
 try {
  await retina.goto(client+'/search');
  for (const [id,file] of [['v2','duster-avant-1000.webp'],['v3','clio-avant-1050.webp']]) {
   const cover = retina.locator(`.catalogue-card[data-vehicle-id="${id}"] img`);
   await cover.scrollIntoViewIfNeeded();
   await expect(cover).toHaveJSProperty('currentSrc',client+'/assets/v32/demo/'+file);
  }
 } finally {
  await retina.close();
 }
});

test('V3.2: les trois tailles du hero sont servies localement dans un montage isolé', async ({page}) => {
 const paths = [720,1440,1920].map(width => '/assets/v32/editorial/route-guadeloupe-'+width+'.webp');
 const fixture = '/assets/v32/hero-recette.html';
 await page.route(client+fixture, route => route.fulfill({contentType:'text/html;charset=utf-8', body:`
  <!doctype html><html lang="fr"><meta name="viewport" content="width=device-width, initial-scale=1">
  <picture>
    <source media="(max-width:599px)" srcset="${paths[0]}" width="720" height="480">
    <img src="${paths[1]}" srcset="${paths[1]} 1440w, ${paths[2]} 1920w" sizes="100vw"
      width="1440" height="960" fetchpriority="high" decoding="async" alt="Route en Guadeloupe au coucher du soleil">
  </picture>`}));
 for (const [index,width] of [390,1280,1920].entries()) {
  await page.setViewportSize({width,height:900});
  await page.goto(client+fixture);
  const hero = page.getByRole('img',{name:/au coucher du soleil/});
  await expect(hero).toHaveJSProperty('currentSrc',client+paths[index]);
  expect(await hero.evaluate(async img => { await img.decode(); return img.naturalWidth/img.naturalHeight; })).toBeCloseTo(1.5,2);
 }
});
