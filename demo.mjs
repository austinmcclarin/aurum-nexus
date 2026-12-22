// Render only intercepted requests. No server, login or real device needed.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {html,sample} from './homepage/fixture.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH,chromiumSandbox:true});
try {
 for(const [name,width,height] of [['homepage',1440,900],['nexus',1440,900],['echo',960,480],['echo-small',640,360]]) {
  const hp=name==='homepage', compact=name.startsWith('echo');
  const p=await browser.newPage({viewport:{width,height},offline:true,reducedMotion:'reduce',timezoneId:'UTC'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(4000);
  await p.route('**/*',route=>{
   const url=new URL(route.request().url()), path=url.pathname;
   if(url.origin!=='https://demo.invalid') { errors.push(url.origin);return route.abort(); }
   if(route.request().isNavigationRequest())return route.fulfill({contentType:'text/html; charset=utf-8',body:hp?html:
    '<!doctype html><meta charset="utf-8"><style>body{margin:0;background:black;color:white;font-family:sans-serif}</style><hui-root></hui-root><script src="/local/aurum/home.js"></script>'});
   const files={'/api/config/custom.js':'homepage/config/custom.js','/api/config/custom.css':'homepage/config/custom.css',
    '/local/aurum/home.js':'home-assistant/www/aurum/home.js','/local/aurum/home.css':'home-assistant/www/aurum/home.css'};
   if(files[path])return route.fulfill({path:files[path]});
   if(path.includes('/example.'))return route.fulfill({status:204});
   const json=sample(url);
   if(!json)errors.push(path);
   return route.fulfill({json:json??{}});
  });
  await p.clock.setFixedTime(new Date('2030-01-01T12:30:00Z'));
  await p.goto('https://demo.invalid/aurum-'+(compact?'echo':name)+'/home');
  if(hp){
   await p.locator('#nodes').getByText('21',{exact:true}).first().waitFor({state:'attached'});
   assert.equal(await p.locator('#aurum-nexus').count(),1);
  } else {
   await p.evaluate(compact=>{
    const root=document.querySelector('hui-root').attachShadow({mode:'open'});
    root.innerHTML='<div class="header"></div><div id="view"></div>';
    const card=document.createElement('aurum-home');
    root.querySelector('#view').append(card);
    const config={compact,kiosk:compact,simulation:true,lamps:['light.example_a','light.example_b'],light_group:'light.example_group',
     weather:'weather.example',battery:'sensor.example_charge',status:'sensor.example_state',charger:'sensor.example_source'};
    card.setConfig(config);
    if(compact)card.shadowRoot.querySelector("#chrome ha-icon").textContent="⛶";
    const state=(state,attributes={})=>({state,attributes});
    window.actions=[];
    card.addEventListener('hass-more-info',e=>actions.push(e.detail.entityId));
    card.hass={config:{time_zone:'UTC'},callService:(...args)=>actions.push(args),states:{
     [config.lamps[0]]:state('on',{brightness:153}),[config.lamps[1]]:state('off'),
     [config.light_group]:state('on',{brightness:153,color_temp_kelvin:3000}),
     [config.weather]:state('sunny',{temperature:22,temperature_unit:'°C',humidity:50}),
     [config.battery]:state('84'),[config.status]:state('Charging'),[config.charger]:state('AC')}};
   },compact);
   assert.match(await p.locator('#health').textContent(),/7 \/ 7/);
   await p.locator('.dial').first().click();
   await p.locator('.details').first().click();
   await p.locator('[data-preset="Evening"]').click();
   assert.deepEqual(await p.evaluate(()=>actions),[['light','toggle',{entity_id:'light.example_a'}],'light.example_a',
    ['light','turn_on',{entity_id:'light.example_group',brightness_pct:25,color_temp_kelvin:2700}]]);
   if(compact){
    assert.equal(await p.locator('input:visible').count(),0);
    await p.locator('#chrome').click();
    assert.equal(await p.locator('main.kiosk').count(),0);
    await p.locator('#chrome').click();
    assert.equal(await p.locator('main.kiosk').count(),1);
   }
  }
  await p.screenshot({path:name+'.png'});
  assert.deepEqual(errors,[]);
  console.log('PASS',name);
  await p.close();
 }
} finally {await browser.close();}
