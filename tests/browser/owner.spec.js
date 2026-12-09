import {test,expect} from '@playwright/test';import {spawn} from 'node:child_process';
import {createApi} from '../../api/server.mjs';import {seed} from '../../api/seed.mjs';
import {auditFixture} from '../../api/audit-fixture.mjs';
import {request,transition} from '../../api/modules/rentals.mjs';import {criteria} from '../../api/modules/documents.mjs';
let target,client,admin,children=[];
const complete=step=>({name:'Citadine de recette fictive',plate:'DEMO-008',year:2022,city:'Le Gosier',category:'Citadine',gearbox:'Manuelle',fuel:'Essence',seats:5,equipment:['Bluetooth'],photos:5,documents:true,safety:true,pets:false,price:32,description:'Présentation fictive de recette sans données réelles.',start:'2027-07-01T09:00',end:'2027-12-01T09:00',step});
test.beforeEach(async()=>{
  const allowedOrigins=new Set();target=createApi({initialize:seed,allowedOrigins});await new Promise(r=>target.server.listen(0,'127.0.0.1',r));
  async function web(app){const child=spawn(process.execPath,['scripts/web.mjs',app],{env:{...process.env,PORT:'0',API_URL:`http://127.0.0.1:${target.server.address().port}`,DEMO_LOOPBACK:'1'},stdio:['ignore','pipe','pipe']});children.push(child);return new Promise((resolve,reject)=>{child.on('error',reject);child.stdout.on('data',data=>{const m=String(data).match(/sur (\d+)/);if(m)resolve(`http://127.0.0.1:${m[1]}`);});});}
  client=await web('client');admin=await web('admin');allowedOrigins.add(client);allowedOrigins.add(admin);
});
test.afterEach(async()=>{children.forEach(c=>c.kill());children=[];await new Promise(r=>target.server.close(r));});
async function persona(page,id='owner',internal=false){const response=await page.request.post((internal?admin:client)+'/api/v1/session',{data:{persona:id}});expect(response.ok()).toBe(true);}
async function open(page,path='/owner/vehicles/new',id='owner'){await persona(page,id);await page.goto(client+path);await expect(page.locator('#main h1')).toBeVisible();}
async function next(page,step){await page.getByRole('button',{name:'Enregistrer et continuer',exact:true}).click();await page.waitForURL(u=>u.searchParams.get('step')===String(step));}
const writes=(page,path)=>{const calls=[];page.on('request',r=>{if(r.method()==='POST'&&new URL(r.url()).pathname==='/api/v1'+path)calls.push({body:r.postDataJSON(),key:r.headers()['idempotency-key']});});return calls;};

for(const [step,title] of [[1,'Véhicule'],[2,'Revue et envoi'],[3,'Véhicule'],[4,'État et photos'],[5,'État et photos'],[6,'Revue et envoi'],[7,'Disponibilité et prix'],[8,'Disponibilité et prix'],[9,'Revue et envoi']])test(`Propriétaire: migration et URL historique du groupe ${step}`,async({page})=>{
  target.store.db.drafts.owner=complete(step);await open(page);await expect(page.locator('#main h1')).toHaveText(title);await expect(page.locator('.owner-sections>a[aria-current=step]')).toContainText(title);if([3,5,6,8,9].includes(step))await expect(page.locator('#owner-group-title-'+step)).toBeFocused();
  await page.goto(client+'/owner/vehicles/new?step='+step);await expect(page.locator('#owner-group-'+step)).toBeVisible();
  await page.getByRole('button',{name:'Sauvegarder et quitter',exact:true}).click();await page.waitForURL(u=>u.pathname==='/owner/vehicles');
  expect(target.store.db.drafts.owner).toEqual(complete(step));await page.getByRole('link',{name:'Reprendre le brouillon',exact:true}).click();await expect(page.locator('#main h1')).toHaveText(title);
});
test('Propriétaire: quatre sections conservent les neuf groupes, gardes et soumission en revue',async({page})=>{
  await open(page);await page.getByLabel('Nom / modèle',{exact:true}).fill('Annonce fictive quatre sections');await next(page,4);
  await page.getByLabel('Bluetooth',{exact:true}).check();for(const box of await page.getByLabel('Ajouter cette vue fictive',{exact:false}).all())await box.check();await next(page,7);
  await page.getByLabel('Présentation et règles du véhicule',{exact:true}).fill('Description fictive conservant les règles de la maquette.');await next(page,2);
  await page.getByLabel('Ajouter les trois documents fictifs',{exact:true}).check();await page.getByLabel('J’ai compris que les conditions de sécurité',{exact:false}).check();await page.getByLabel('Soumettre cette annonce fictive à la revue.',{exact:true}).check();
  const posted=writes(page,'/owner/vehicles');await page.getByRole('button',{name:'Envoyer pour validation',exact:true}).evaluate(b=>{b.click();b.click();});await page.waitForURL(u=>/^\/owner\/vehicles\/v-/.test(u.pathname));
  const id=new URL(page.url()).pathname.split('/').at(-1),vehicle=target.store.db.vehicles.find(v=>v.id===id);expect(vehicle.status).toBe('pending');expect(vehicle.checksPassed).toBe(false);expect(vehicle.photos).toBe(5);expect(vehicle.equipment).toContain('Bluetooth');expect(target.store.db.documents.filter(d=>d.vehicleId===id)).toHaveLength(3);expect(posted).toHaveLength(1);expect(posted[0].key).toBeTruthy();expect(target.store.db.drafts.owner).toBeUndefined();
});
test('Propriétaire: saisie locale, choix des vues et étape repris sans sauvegarde implicite',async({page})=>{
  await open(page);const calls=writes(page,'/owner/draft');await page.getByLabel('Nom / modèle',{exact:true}).fill('Saisie locale distincte');await page.reload();await expect(page.getByLabel('Nom / modèle',{exact:true})).toHaveValue('Saisie locale distincte');expect(calls).toHaveLength(0);
  await page.goto(client+'/owner/vehicles/new?step=5');const boxes=page.getByLabel('Ajouter cette vue fictive',{exact:false});await boxes.nth(3).check();await boxes.nth(4).check();await page.reload();await expect(boxes.nth(3)).toBeChecked();await expect(boxes.nth(0)).not.toBeChecked();
  await page.getByRole('button',{name:'Sauvegarder et quitter',exact:true}).click();await page.waitForURL(u=>u.pathname==='/owner/vehicles');expect(target.store.db.drafts.owner.photos).toBe(2);expect(target.store.db.drafts.owner.step).toBe(5);await page.getByRole('link',{name:'Reprendre le brouillon',exact:true}).click();await expect(boxes.nth(4)).toBeChecked();await expect(boxes.nth(0)).not.toBeChecked();
});
for(const afterWrite of [false,true])test(`Propriétaire: sauvegarde perdue ${afterWrite?'après':'avant'} écriture et reprise sans perte`,async({page})=>{
  await open(page);await page.getByLabel('Nom / modèle',{exact:true}).fill('Brouillon réseau fictif');const calls=writes(page,'/owner/draft');
  await page.route('**/api/v1/owner/draft',async route=>{if(route.request().method()!=='POST')return route.continue();if(afterWrite)await route.fetch();await route.abort('failed');});
  await page.getByRole('button',{name:'Sauvegarder et quitter',exact:true}).click();await expect(page.locator('#draft-status')).toContainText('Échec de sauvegarde');await page.reload();await expect(page.getByLabel('Nom / modèle',{exact:true})).toHaveValue('Brouillon réseau fictif');expect(calls).toHaveLength(1);
  await page.unroute('**/api/v1/owner/draft');await page.getByRole('button',{name:'Sauvegarder et quitter',exact:true}).click();await page.waitForURL(u=>u.pathname==='/owner/vehicles');expect(target.store.db.drafts.owner.name).toBe('Brouillon réseau fictif');
});
test('Propriétaire: compte distinct et changement de session ne transmettent aucun ancien brouillon',async({page})=>{
  await open(page);const calls=writes(page,'/owner/draft');await page.getByLabel('Nom / modèle',{exact:true}).fill('Texte du propriétaire A');await persona(page,'other');await page.getByRole('button',{name:'Sauvegarder et quitter',exact:true}).click();await expect(page.locator('#main')).toContainText('compte');expect(calls).toHaveLength(0);await expect(page.getByLabel('Nom / modèle',{exact:true})).toHaveCount(0);
  await page.reload();await expect(page.getByLabel('Nom / modèle',{exact:true})).toHaveValue('');await persona(page);await page.reload();await expect(page.getByLabel('Nom / modèle',{exact:true})).toHaveValue('Texte du propriétaire A');expect(target.store.db.drafts.other).toBeUndefined();
});
test('Propriétaire: changement de contenu comparé, reprise guidée et réapplication des seuls champs locaux',async({page,browser})=>{
  target.store.db.drafts.owner=complete(7);await open(page);await page.getByLabel('Présentation et règles du véhicule',{exact:true}).fill('Nouvelle description fictive locale uniquement.');const calls=writes(page,'/owner/draft');
  const second=await browser.newContext();try{await second.request.post(client+'/api/v1/session',{data:{persona:'owner'}});const changed=await second.request.post(client+'/api/v1/owner/draft',{data:{...complete(5),price:99}});expect(changed.ok()).toBe(true);}finally{await second.close();}
  await page.getByRole('button',{name:'Sauvegarder et quitter',exact:true}).click();await expect(page.locator('#draft-conflict')).toContainText('La sauvegarde est suspendue jusqu’à votre choix.');expect(calls).toHaveLength(0);expect(target.store.db.drafts.owner.price).toBe(99);
  await expect(page.locator('#draft-conflict h2')).toBeFocused();
  await expect(page.locator('#draft-conflict').getByRole('heading',{name:'Prix journalier fictif',exact:true})).toBeVisible();
  await expect(page.locator('#draft-conflict')).toContainText(/99\s*€/);
  await page.getByRole('button',{name:'Garder ma saisie pour la relire',exact:true}).click();await page.waitForURL(u=>u.searchParams.get('step')==='5');await expect(page.locator('#main h1')).toHaveText('État et photos');
  expect(calls).toHaveLength(0);
  await page.goto(client+'/owner/vehicles/new?step=7');await expect(page.getByLabel('Prix journalier fictif (€)',{exact:true})).toHaveValue('99');await expect(page.getByLabel('Présentation et règles du véhicule',{exact:true})).toHaveValue('Nouvelle description fictive locale uniquement.');await page.getByRole('button',{name:'Sauvegarder et quitter',exact:true}).click();await page.waitForURL(u=>u.pathname==='/owner/vehicles');expect(target.store.db.drafts.owner.price).toBe(99);expect(target.store.db.drafts.owner.description).toContain('locale uniquement');
});
test('Propriétaire: la version globale n’est pas une version de brouillon, choix explicite du serveur',async({page})=>{
  target.store.db.drafts.owner=complete(1);await open(page);target.store.db.version+=50;await page.getByLabel('Nom / modèle',{exact:true}).fill('Nom local');await page.getByRole('button',{name:'Sauvegarder et quitter',exact:true}).click();await page.waitForURL(u=>u.pathname==='/owner/vehicles');expect(target.store.db.drafts.owner.name).toBe('Nom local');
  await page.getByRole('link',{name:'Reprendre le brouillon',exact:true}).click();await page.getByLabel('Nom / modèle',{exact:true}).fill('À abandonner explicitement');target.store.db.drafts.owner.name='Nom serveur plus récent';await page.getByRole('button',{name:'Sauvegarder et quitter',exact:true}).click();await expect(page.locator('#draft-conflict')).toBeVisible();await page.getByRole('button',{name:'Reprendre la version enregistrée',exact:true}).click();await expect(page.getByLabel('Nom / modèle',{exact:true})).toHaveValue('Nom serveur plus récent');
  expect(target.store.db.drafts.owner.name).toBe('Nom serveur plus récent');
});
test('Propriétaire: brouillon incomplet sauvegardable, soumission bloquée et dates invalides explicites',async({page})=>{
  await open(page,'/owner/vehicles/new?step=9');const submissions=writes(page,'/owner/vehicles');await page.getByLabel('Ajouter les trois documents fictifs',{exact:true}).check();await page.getByLabel('J’ai compris que les conditions de sécurité',{exact:false}).check();await page.getByLabel('Soumettre cette annonce fictive à la revue.',{exact:true}).check();await page.getByRole('button',{name:'Envoyer pour validation',exact:true}).click();await expect(page.locator('.form-error')).toContainText('Complétez les groupes');expect(submissions).toHaveLength(0);
  await page.getByRole('button',{name:'Sauvegarder et quitter',exact:true}).click();await page.waitForURL(u=>u.pathname==='/owner/vehicles');expect(target.store.db.drafts.owner.step).toBe(9);
  await page.goto(client+'/owner/vehicles/new?step=8');await page.getByLabel('Présentation et règles du véhicule',{exact:true}).fill('Description fictive avant contrôle de période.');await page.getByLabel('Disponible du (heure Guadeloupe)',{exact:true}).fill('2027-09-10T09:00');await page.getByLabel('Au',{exact:true}).fill('2027-09-09T09:00');await page.getByRole('button',{name:'Enregistrer et continuer',exact:true}).click();await expect(page.locator('.form-error')).toContainText('Le retour doit suivre');await expect(page.getByLabel('Au',{exact:true})).toHaveValue('2027-09-09T09:00');
});
for(const afterWrite of [false,true])test(`Propriétaire: soumission incertaine ${afterWrite?'après':'avant'} écriture, même clé sans double annonce`,async({page})=>{
  target.store.db.drafts.owner=complete(9);await open(page);const submissions=writes(page,'/owner/vehicles'),before=target.store.db.vehicles.length;
  await page.route('**/api/v1/owner/vehicles',async route=>{if(afterWrite)await route.fetch();await route.abort('failed');});await page.getByLabel('Soumettre cette annonce fictive à la revue.',{exact:true}).check();await page.getByRole('button',{name:'Envoyer pour validation',exact:true}).click();await expect(page.locator('#owner-submission')).toContainText('Envoi à vérifier');await page.reload();await expect(page.locator('#owner-submission')).toContainText('Envoi à vérifier');expect(submissions).toHaveLength(1);
  await expect(page.locator('#owner-submission h2')).toBeFocused();
  await expect(page.getByLabel('Soumettre cette annonce fictive à la revue.',{exact:true})).toBeDisabled();
  await page.getByRole('link',{name:'Vérifier mon parc',exact:true}).click();
  const resume = page.getByRole('link',{name:'Vérifier mon envoi',exact:true});
  await expect(resume).toHaveAttribute('href','/owner/vehicles/new?step=9');
  await resume.click();
  await expect(page.locator('#owner-submission h2')).toBeFocused();
  expect(submissions).toHaveLength(1);
  await page.unroute('**/api/v1/owner/vehicles');await page.getByRole('button',{name:'Réessayer le même envoi',exact:true}).click();await page.waitForURL(u=>/^\/owner\/vehicles\/v-/.test(u.pathname));expect(submissions).toHaveLength(2);expect(submissions[1]).toEqual(submissions[0]);expect(target.store.db.vehicles).toHaveLength(before+1);
  const id = new URL(page.url()).pathname.split('/').at(-1);
  expect(target.store.db.vehicles.find(vehicle=>vehicle.id===id).status).toBe('pending');
  expect(target.store.db.documents.filter(doc=>doc.vehicleId===id)).toHaveLength(3);
});
test('Propriétaire: publication contrôlée, pause, remplacement documentaire et refus de remise en ligne',async({page})=>{
  target.store.db.drafts.owner=complete(9);await open(page);await page.getByLabel('Soumettre cette annonce fictive à la revue.',{exact:true}).check();await page.getByRole('button',{name:'Envoyer pour validation',exact:true}).click();await page.waitForURL(u=>/^\/owner\/vehicles\/v-/.test(u.pathname));const id=new URL(page.url()).pathname.split('/').at(-1);
  await persona(page,'admin',true);let v=target.store.db.vehicles.find(v=>v.id===id);let denied=await page.request.post(admin+'/api/v1/admin/listings/'+id,{data:{version:v.version,decision:'published',reason:'Recette publication',coverage:true}});expect(denied.status()).toBe(422);
  for(const d of target.store.db.documents.filter(d=>d.vehicleId===id)){const r=await page.request.post(admin+'/api/v1/admin/documents/'+d.id,{data:{version:d.version,decision:'verified',reason:'Contrôle synthétique de recette',checks:criteria.map(label=>({label,result:'pass',note:''}))}});expect(r.ok()).toBe(true);}
  v=target.store.db.vehicles.find(v=>v.id===id);const published=await page.request.post(admin+'/api/v1/admin/listings/'+id,{data:{version:v.version,decision:'published',reason:'Recette contrôles complets',coverage:true}});expect(published.ok()).toBe(true);await page.reload();await expect(page.getByRole('button',{name:'Mettre en pause',exact:true})).toBeVisible();await page.getByRole('button',{name:'Mettre en pause',exact:true}).click();await page.getByRole('button',{name:'Confirmer',exact:true}).click();await expect(page.getByRole('button',{name:'Remettre en ligne',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Soumettre une nouvelle version fictive',exact:true}).first().click();await page.getByRole('button',{name:'Confirmer',exact:true}).click();await expect(page.locator('#owner-documents')).toContainText('version 2');await expect(page.getByRole('button',{name:'Remettre en ligne',exact:true})).toBeDisabled();const deniedResume=await page.request.post(client+'/api/v1/owner/vehicles/'+id+'/resume',{data:{}});expect(deniedResume.status()).toBe(409);expect(target.store.db.vehicles.find(v=>v.id===id).status).toBe('paused');
});
test('Propriétaire: calendrier en liste, blocage conflictuel, libération et annonce obsolète',async({page})=>{
  const db=target.store.db,renter=db.users.find(u=>u.id==='renter'),owner=db.users.find(u=>u.id==='owner');const r=request(db,renter,{vehicleId:'v1',start:'2027-09-10T13:00Z',end:'2027-09-12T13:00Z'});transition(db,owner,r,'accept',{});
  await page.setViewportSize({width:320,height:844});await open(page,'/owner/vehicles/v1#owner-calendar');await expect(page.locator('.owner-calendar-list')).toContainText('Créneau occupé');await expect(page.locator('.owner-calendar-desktop')).toBeHidden();
  await page.getByLabel('Indisponible à partir du',{exact:true}).fill('2027-09-10T09:00');await page.getByLabel('Jusqu’au',{exact:true}).fill('2027-09-11T09:00');await page.getByRole('button',{name:'Bloquer ce créneau',exact:true}).click();await confirmOwner(page);await expect(page.getByRole('dialog').locator('.form-error')).toContainText('location occupe');await page.getByRole('button',{name:'Annuler',exact:true}).click();await expect(page.getByLabel('Indisponible à partir du',{exact:true})).toHaveValue('2027-09-10T09:00');
  await page.getByLabel('Indisponible à partir du',{exact:true}).fill('2027-09-20T09:00');await page.getByLabel('Jusqu’au',{exact:true}).fill('2027-09-21T09:00');await page.getByRole('button',{name:'Bloquer ce créneau',exact:true}).click();await confirmOwner(page);await expect(page.getByRole('button',{name:'Libérer',exact:true})).toBeVisible();await page.getByRole('button',{name:'Libérer',exact:true}).click();await confirmOwner(page);await expect(page.getByRole('button',{name:'Libérer',exact:true})).toHaveCount(0);
  await page.getByLabel('Nom du véhicule',{exact:true}).fill('Modification locale préservée');target.store.db.vehicles.find(v=>v.id==='v1').version++;const edits=writes(page,'/owner/vehicles/v1/edit');await page.getByRole('button',{name:'Enregistrer les modifications',exact:true}).click();await expect(page.locator('#owner-context')).toContainText('réexaminez');await expect(page.getByLabel('Nom du véhicule',{exact:true})).toHaveValue('Modification locale préservée');expect(edits).toHaveLength(0);
});
const confirmOwner = page => page.getByRole('dialog').getByRole('button',{name:'Confirmer',exact:true}).click();

for(const width of [320,375,390,430,768,1024,1280,1440])test(`Propriétaire: parc, assistant et gestion sans débordement à ${width}px`,async({page})=>{
  target.store.db.drafts.owner=complete(5);await page.setViewportSize({width,height:844});await persona(page);
  for(const path of ['/owner','/owner/vehicles','/owner/vehicles/v1','/owner/vehicles/new?step=5','/owner/revenue','/owner/reputation']){await page.goto(client+path);await expect(page.locator('#main h1')).toBeVisible();await page.evaluate(()=>document.fonts.ready);expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);}
});
test('Propriétaire: accès croisé refusé, parc vide, refus de publication et étape invalide',async({page})=>{
  await open(page,'/owner/vehicles/v1','other');await expect(page.locator('#main h1')).toHaveText('Accès non autorisé');await expect(page.locator('#main')).toContainText('introuvable dans votre espace');const crossed=await page.request.post(client+'/api/v1/owner/vehicles/v1/edit',{data:{name:'Croisé',description:'Description fictive interdite.',price:32}});expect(crossed.status()).toBe(403);
  target.store.db.vehicles=target.store.db.vehicles.filter(v=>v.ownerId!=='owner');await open(page,'/owner/vehicles');await expect(page.locator('#main')).toContainText('Aucun véhicule');await page.goto(client+'/owner/vehicles/new?step=99');await expect(page.locator('#main')).toContainText('Étape demandée invalide');
});

test('Propriétaire: interruption initiale conserve la saisie et refus motivé reste visible',async({page})=>{
  await open(page);await page.getByLabel('Nom / modèle',{exact:true}).fill('Saisie avant interruption initiale');
  await page.route('**/api/v1/owner/draft',route=>route.abort('failed'));await page.reload();await expect(page.locator('#main h1')).toHaveText('Impossible de charger cette page');await page.unroute('**/api/v1/owner/draft');await page.getByRole('button',{name:'Réessayer',exact:true}).click();await expect(page.getByLabel('Nom / modèle',{exact:true})).toHaveValue('Saisie avant interruption initiale');
  await persona(page,'admin',true);const v=target.store.db.vehicles.find(v=>v.id==='v1');const response=await page.request.post(admin+'/api/v1/admin/listings/v1',{data:{version:v.version,decision:'changes_requested',reason:'Compléter les informations fictives avant nouvelle revue.'}});expect(response.ok()).toBe(true);
  await page.goto(client+'/owner/vehicles?status=changes_requested');await expect(page.locator('.owner-vehicle-row')).toHaveCount(1);await page.getByRole('link',{name:'Gérer le véhicule',exact:true}).click();await expect(page.locator('#main')).toContainText('Compléter les informations fictives avant nouvelle revue.');await expect(page.getByRole('button',{name:'Mettre en pause',exact:true})).toHaveCount(0);
});
test('Propriétaire: modification pendant une sauvegarde reste locale et exige une seconde sauvegarde',async({page})=>{
  await open(page);await page.getByLabel('Nom / modèle',{exact:true}).fill('Premier nom figé');let release;const gate=new Promise(r=>release=r);let entered;const incoming=new Promise(r=>entered=r);
  await page.route('**/api/v1/owner/draft',async route=>{if(route.request().method()!=='POST')return route.continue();entered();await gate;await route.continue();});
  await page.getByRole('button',{name:'Sauvegarder et quitter',exact:true}).click();await incoming;await page.getByLabel('Nom / modèle',{exact:true}).fill('Saisie plus récente à conserver');release();
  await expect(page.locator('#draft-status')).toContainText('saisie plus récente');await expect(page.getByLabel('Nom / modèle',{exact:true})).toHaveValue('Saisie plus récente à conserver');expect(target.store.db.drafts.owner.name).toBe('Premier nom figé');await page.unroute('**/api/v1/owner/draft');
  await page.getByRole('button',{name:'Sauvegarder et quitter',exact:true}).click();await page.waitForURL(u=>u.pathname==='/owner/vehicles');expect(target.store.db.drafts.owner.name).toBe('Saisie plus récente à conserver');
});

test('Espace propriétaire: visiteur, activation relue et accès depuis un compte déjà actif',async({page})=>{
  await page.goto(client+'/owner/start');
  await expect(page.getByRole('img',{name:/Grande Anse/})).toBeVisible();
  await page.getByLabel('Prix fictif par jour (€)',{exact:true}).fill('40');
  await page.getByLabel('Jours loués par mois',{exact:true}).fill('9');
  await page.getByRole('button',{name:'Calculer',exact:true}).click();
  await expect(page.locator('#estimate-result')).toContainText(/360\s*€ bruts illustratifs/);
  await page.getByRole('link',{name:'Commencer mon parcours',exact:true}).click();
  await page.waitForURL(url=>url.pathname==='/login');
  expect(new URL(page.url()).searchParams.get('next')).toBe('/owner/start');
  await page.getByLabel('Compte de démonstration').selectOption('newcomer');
  await page.getByRole('button',{name:'Entrer dans la démo',exact:true}).click();
  await page.waitForURL(client+'/owner/start');
  const activation = page.getByRole('button',{name:'Activer mon espace propriétaire',exact:true});
  const posts = writes(page,'/owner/onboarding');
  await activation.click();
  expect(posts).toHaveLength(0);
  await page.route('**/api/v1/owner/onboarding',async route=>{await route.fetch();await route.abort();});
  await page.getByLabel(/J’utilise uniquement des données fictives/).check();
  await activation.click();
  await page.waitForURL(client+'/owner/vehicles/new');
  expect(posts).toHaveLength(1);
  await page.goto(client+'/owner/start');
  await expect(page.getByText('Votre espace propriétaire est déjà actif.')).toBeVisible();
  await expect(activation).toHaveCount(0);
});

test('Espace propriétaire: brouillon indisponible distinct du vide et données privées après changement de compte',async({page})=>{
  await persona(page);
  await page.route('**/api/v1/owner/draft',route=>route.abort());
  await page.goto(client+'/owner');
  await expect(page.getByText(/Le brouillon enregistré est indisponible/)).toBeVisible();
  await expect(page.getByText('Aucun brouillon à reprendre.',{exact:true})).toHaveCount(0);
  await page.unroute('**/api/v1/owner/draft');
  await page.reload();
  await expect(page.getByText('Aucun brouillon à reprendre.',{exact:true})).toBeVisible();
  await page.goto(client+'/owner/vehicles/v1');
  const button = page.getByRole('button',{name:'Mettre en pause',exact:true});
  await button.click();
  await persona(page,'other');
  const posts = writes(page,'/owner/vehicles/v1/pause');
  await confirmOwner(page);
  await expect(page.getByRole('heading',{name:'Compte propriétaire changé',exact:true})).toBeFocused();
  expect(posts).toHaveLength(0);
});

test('Espace propriétaire: filtre du parc, identité de la photo et retour à la même vue',async({page})=>{
  const db = target.store.db;
  db.vehicles.find(v=>v.id==='v1').status='paused';
  await open(page,'/owner/vehicles?status=paused');
  await expect(page.locator('.owner-vehicle-row')).toHaveCount(1);
  const picture = page.locator('.owner-vehicle-row img');
  await expect(picture).toHaveAttribute('src','/assets/vehicles/citadine-verte-avant-420.webp');
  await expect(picture).toHaveAttribute('data-vehicle-name','Peugeot 208');
  await page.getByRole('link',{name:'Gérer le véhicule',exact:true}).click();
  await expect(page.locator('#main').getByRole('link',{name:'Mon parc',exact:true})).toHaveAttribute('href','/owner/vehicles?status=paused');
  await page.locator('#main').getByRole('link',{name:'Mon parc',exact:true}).click();
  const selected = page.getByRole('link',{name:'En pause',exact:true});
  await expect(selected).toHaveAttribute('aria-current','page');
  await page.setViewportSize({width:320,height:844});
  await expect(selected).toBeVisible();
  const secondary = page.getByRole('link',{name:'À corriger',exact:true});
  await expect(secondary).toBeHidden();
  await page.locator('#fleet-filters summary').press('Enter');
  await expect(secondary).toBeVisible();
  await expect(selected).toHaveAttribute('aria-current','page');
});

test('OWN-02 : trois compteurs et les deux actions accessibles au premier écran à 390 × 844',async({page})=>{
  target.store.transact(db=>Object.assign(db,auditFixture()));
  await page.setViewportSize({width:390,height:844});
  await persona(page,'audit-o02');
  const saved = await page.request.post(client+'/api/v1/owner/draft',{data:complete(5)});
  expect(saved.ok()).toBe(true);
  await page.goto(client+'/owner');
  const exam = page.getByRole('link',{name:'Examiner la demande',exact:true});
  const resume = page.getByRole('link',{name:'Reprendre le brouillon',exact:true});
  await expect(exam).toHaveAttribute('href','/rental/audit-LP-009?ownerTab=requested');
  await expect(resume).toHaveAttribute('href','/owner/vehicles/new?step=5');
  const view = await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.querySelectorAll('.owner-dashboard-fleet img')].map(img=>img.decode()));
    const counters = [...document.querySelectorAll('.owner-counts > a')].map(el=>el.getBoundingClientRect().y);
    const barTop = document.querySelector('.bottom-nav').getBoundingClientRect().top;
    const actions = [...document.querySelectorAll('.owner-priority a, .owner-draft-card a')].map(el=>{
      const {x,y,width,height,bottom}=el.getBoundingClientRect();
      const hits = [[.1,.15],[.5,.5],[.9,.85]].every(([px,py])=>
        el.contains(document.elementFromPoint(x+px*width,y+py*height)));
      return {y,bottom,hits};
    });
    return {counters,barTop,actions,scrollY};
  });
  expect(view.scrollY).toBe(0);
  expect(view.counters).toHaveLength(3);
  expect(new Set(view.counters).size).toBe(1);
  expect(view.actions).toHaveLength(2);
  expect(view.actions[0].y).toBeLessThan(view.actions[1].y);
  expect(view.actions.every(action=>action.hits && action.bottom<=view.barTop)).toBe(true);
});

test('Espace propriétaire: pause, remise en ligne, retrait refusé puis autorisé',async({page})=>{
  const db = target.store.db;
  const r = request(db,db.users.find(u=>u.id==='renter'),{vehicleId:'v1',start:'2027-09-10T13:00Z',end:'2027-09-12T13:00Z'});
  transition(db,db.users.find(u=>u.id==='owner'),r,'accept',{});
  await open(page,'/owner/vehicles/v1');
  for (const action of ['Mettre en pause','Remettre en ligne','Retirer le véhicule']) {
    await page.getByRole('button',{name:action,exact:true}).click();
    await confirmOwner(page);
  }
  await expect(page.getByRole('dialog').locator('.form-error')).toContainText('Une location active empêche le retrait.');
  expect(target.store.db.vehicles.find(v=>v.id==='v1').status).toBe('published');
  await page.getByRole('button',{name:'Annuler',exact:true}).click();
  await expect(page.getByRole('button',{name:'Retirer le véhicule',exact:true})).toBeFocused();
  target.store.db.rentals.find(item=>item.id===r.id).status='withdrawn';
  await page.getByRole('button',{name:'Retirer le véhicule',exact:true}).click();
  await confirmOwner(page);
  await expect(page.getByText('Retirée',{exact:true}).first()).toBeVisible();
  await expect(page.getByRole('button',{name:'Enregistrer les modifications',exact:true})).toBeDisabled();
});

test('Espace propriétaire: demande relue dans le suivi et retour au filtre',async({page})=>{
  const db = target.store.db;
  const r = request(db,db.users.find(u=>u.id==='renter'),{vehicleId:'v1',start:'2027-09-10T13:00Z',end:'2027-09-12T13:00Z'});
  await open(page,'/owner/requests?tab=requested');
  const item = page.getByRole('link',{name:'Examiner la demande',exact:true});
  await expect(item).toBeVisible();
  transition(db,db.users.find(u=>u.id==='owner'),r,'accept',{});
  await item.click();
  await expect(page.getByRole('link',{name:'Mes demandes',exact:true})).toHaveAttribute('href','/owner/requests?tab=requested');
  await expect(page.getByRole('button',{name:'Refuser',exact:true})).toHaveCount(0);
  await page.getByRole('link',{name:'Mes demandes',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Aucune demande dans cette vue'})).toBeVisible();
});

test('Espace propriétaire: un calendrier conserve les bornes locales entre deux mois',async({page})=>{
  const db = target.store.db;
  const r = request(db,db.users.find(u=>u.id==='renter'),{vehicleId:'v1',start:'2027-09-30T22:00Z',end:'2027-10-02T04:00Z'});
  const v = db.vehicles.find(item=>item.id==='v1');
  v.availability.blocked.push({id:'qa-block',start:'2027-10-03T12:00Z',end:'2027-10-03T14:00Z'});
  await open(page,'/owner/vehicles/v1#owner-calendar');
  const cell = day => page.locator('#owner-month-grid').getByRole('listitem').filter({has:page.locator('small')}).and(page.locator('[aria-label^="'+day+'"]'));
  await expect(cell('2027-09-30')).toHaveAttribute('aria-label',/Demande · créneau non réservé/);
  await page.getByRole('button',{name:'Mois suivant',exact:true}).click();
  await expect(cell('2027-10-01')).toHaveAttribute('aria-label',/Demande · créneau non réservé/);
  await expect(cell('2027-10-02')).toHaveAttribute('aria-label','2027-10-02');
  await expect(cell('2027-10-03')).toHaveAttribute('aria-label',/blocage manuel/);
  await page.setViewportSize({width:390,height:844});
  await expect(page.getByLabel('Mois à consulter',{exact:true})).toBeVisible();
  await expect(page.locator('.owner-period:visible')).toHaveCount(2);
  await page.getByRole('button',{name:'Mois précédent',exact:true}).press('Enter');
  await expect(page.locator('.owner-period:visible')).toHaveCount(1);
  await page.getByRole('button',{name:'Mois suivant',exact:true}).press('Enter');
  transition(db,db.users.find(u=>u.id==='owner'),r,'accept',{});
  await page.setViewportSize({width:1440,height:960});
  await page.reload();
  await expect(page.getByLabel('Mois à consulter',{exact:true})).toHaveValue('2027-10');
  await expect(cell('2027-10-01')).toHaveAttribute('aria-label',/Créneau occupé/);
});

for (const afterWrite of [false,true]) test(`Espace propriétaire: blocage interrompu ${afterWrite?'après':'avant'} écriture et une seule période`,async({page})=>{
  await open(page,'/owner/vehicles/v1#owner-calendar');
  const calls = writes(page,'/owner/vehicles/v1/block');
  await page.route('**/api/v1/owner/vehicles/v1/block',async route=>{if(afterWrite)await route.fetch();await route.abort();});
  await page.getByLabel('Indisponible à partir du',{exact:true}).fill('2027-09-20T09:00');
  await page.getByLabel('Jusqu’au',{exact:true}).fill('2027-09-21T09:00');
  await page.getByRole('button',{name:'Bloquer ce créneau',exact:true}).click();
  await confirmOwner(page);
  if (!afterWrite) {
    await expect(page.getByRole('dialog').locator('.form-error')).toContainText('Le résultat reste à vérifier');
    await page.unroute('**/api/v1/owner/vehicles/v1/block');
    await page.reload();
    await expect(page.getByLabel('Indisponible à partir du',{exact:true})).toHaveValue('2027-09-20T09:00');
    await page.getByRole('button',{name:'Bloquer ce créneau',exact:true}).click();
    await confirmOwner(page);
  }
  await expect(page.getByRole('button',{name:'Libérer',exact:true})).toHaveCount(1);
  await expect(page.locator('#calendar-title')).toBeFocused();
  expect(new URL(page.url()).hash).toBe('#owner-calendar');
  expect(calls).toHaveLength(afterWrite?1:2);
  if (!afterWrite) expect(calls[1]).toEqual(calls[0]);
  expect(target.store.db.vehicles.find(v=>v.id==='v1').availability.blocked).toHaveLength(1);
});

test('Espace propriétaire: brut simulé, montant absent et réponse à un avis du compte',async({page})=>{
  const db = target.store.db;
  await open(page,'/owner/revenue');
  await expect(page.getByRole('heading',{name:'Aucun paiement simulé'})).toBeVisible();
  const rental = request(db,db.users.find(u=>u.id==='renter'),{vehicleId:'v1',start:'2027-09-10T13:00Z',end:'2027-09-12T13:00Z'});
  rental.payment='simulated_paid';
  const id = rental.id;
  await page.reload();
  await expect(page.locator('.owner-counts')).toContainText(new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(rental.quote.total));
  target.store.db.rentals.find(r=>r.id===id).quote.total=null;
  await page.reload();
  await expect(page.locator('.owner-counts')).toContainText('Montant non disponible');
  await page.goto(client+'/owner/reputation');
  await page.getByRole('button',{name:'Répondre à cet avis',exact:true}).click();
  const field = page.getByLabel('Votre réponse publique',{exact:true});
  await field.fill('    ');
  await confirmOwner(page);
  await expect(page.getByRole('dialog').locator('.form-error')).toContainText('au moins trois caractères');
  await field.fill('Merci pour cet échange fictif.');
  await confirmOwner(page);
  await expect(page.locator('.owner-review-reply')).toContainText('Merci pour cet échange fictif.');
  await open(page,'/owner/reputation','other');
  await expect(page.getByRole('heading',{name:'Votre réputation se construit'})).toBeVisible();
  const forbidden = await page.request.post(client+'/api/v1/reviews/review-demo',{data:{reply:'Réponse tierce fictive'}});
  expect(forbidden.status()).toBe(403);
});

test('Assistant: cinq angles et compteur annoncés au clavier à 320 px',async({page})=>{
  await page.setViewportSize({width:320,height:844});
  await open(page,'/owner/vehicles/new?step=5');
  const count = page.getByRole('status').filter({hasText:'vues sélectionnées'});
  await expect(count).toHaveText('0 sur 5 vues sélectionnées');
  const views = page.getByRole('checkbox',{name:/Ajouter cette vue fictive/});
  await expect(views).toHaveCount(5);
  const right = page.getByRole('checkbox',{name:'Ajouter cette vue fictive · Profil droit',exact:true});
  await right.focus();
  await page.keyboard.press('Space');
  await expect(count).toHaveText('1 sur 5 vues sélectionnées');
  await expect(right).toBeChecked();
  await expect(page.locator('#draft-last-saved')).toHaveText('Aucune sauvegarde serveur confirmée');
  await expect(page.locator('#draft-status')).toContainText('Saisie locale');
  expect(await right.locator('..').evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  await page.reload();
  await expect(right).toBeChecked();
  await expect(count).toHaveText('1 sur 5 vues sélectionnées');
});

test('Assistant: aperçu par section et lien incomplet focalisé sans sauvegarde',async({page})=>{
  target.store.db.drafts.owner = {...complete(9),photos:2,documents:false};
  await page.setViewportSize({width:390,height:844});
  await open(page,'/owner/vehicles/new?step=9');
  const draftPosts = writes(page,'/owner/draft');
  const submissions = writes(page,'/owner/vehicles');
  const recap = page.getByRole('complementary',{name:'Aperçu du dossier',exact:true});
  await page.getByRole('link',{name:'Relire l’aperçu du dossier',exact:true}).press('Enter');
  await expect(recap.getByRole('heading',{level:2})).toBeFocused();
  await expect(recap).toContainText('2 sur 5');
  const details = recap.getByText('Détails du dossier',{exact:true});
  await details.press('Enter');
  await page.setViewportSize({width:1440,height:960});
  await expect(details).toBeFocused();
  await expect(recap.getByRole('heading',{level:3})).toHaveText(['Véhicule','État et photos','Disponibilité et prix','Revue']);
  await expect(recap).toContainText('Carte grise, assurance et contrôle technique');
  await page.getByRole('link',{name:'Trois documents synthétiques',exact:true}).click();
  await expect(page.locator('#owner-group-title-2')).toBeFocused();
  expect(new URL(page.url()).searchParams.get('step')).toBe('2');
  expect(draftPosts).toHaveLength(0);
  expect(submissions).toHaveLength(0);
});

test('Assistant: stockage indisponible sans envoi d’annonce ni perte lors de la comparaison',async({page})=>{
  target.store.db.drafts.owner = complete(9);
  await page.addInitScript(()=>{
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key,value){
      if (key==='peyi-owner-draft-v1:owner' && JSON.parse(value).attempt) throw new DOMException('Stockage fictif indisponible','QuotaExceededError');
      return original.call(this,key,value);
    };
  });
  await open(page);
  const submissions = writes(page,'/owner/vehicles'), before = target.store.db.vehicles.length;
  const consent = page.getByLabel('Soumettre cette annonce fictive à la revue.',{exact:true});
  await consent.check();
  await page.getByRole('button',{name:'Envoyer pour validation',exact:true}).click();
  await expect(page.locator('#draft-status')).toContainText('Envoi suspendu');
  await expect(page.locator('#draft-status')).toBeFocused();
  await expect(consent).toBeChecked();
  expect(submissions).toHaveLength(0);
  expect(target.store.db.vehicles).toHaveLength(before);
  expect(target.store.db.drafts.owner).toEqual(complete(9));

  await page.goto(client+'/owner/vehicles/new?step=7');
  const description = page.getByLabel('Présentation et règles du véhicule',{exact:true});
  await description.fill('Description fictive à conserver pendant la comparaison.');
  target.store.db.drafts.owner.price = 55;
  await page.evaluate(()=>{
    const previous = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key,value){
      if (key==='peyi-owner-draft-v1:owner' && JSON.parse(value).base?.price === 55) throw new DOMException('Stockage fictif indisponible','QuotaExceededError');
      return previous.call(this,key,value);
    };
  });
  const drafts = writes(page,'/owner/draft');
  await page.getByRole('button',{name:'Sauvegarder et quitter',exact:true}).click();
  await page.getByRole('button',{name:'Garder ma saisie pour la relire',exact:true}).click();
  await expect(page.locator('#draft-status')).toContainText('La comparaison reste ouverte');
  await expect(description).toHaveValue('Description fictive à conserver pendant la comparaison.');
  expect(new URL(page.url()).searchParams.get('step')).toBe('7');
  expect(drafts).toHaveLength(0);
});
