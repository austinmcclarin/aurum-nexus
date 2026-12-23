// Regression tests for the lighting card and the storage panel.
// Requests are intercepted, as in demo.mjs. Nothing is written to disk.
import {createRequire} from 'node:module';
import {after,before,test} from 'node:test';
import assert from 'node:assert/strict';
import {html,sample} from './homepage/fixture.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const files={'/api/config/custom.js':'homepage/config/custom.js','/api/config/custom.css':'homepage/config/custom.css',
 '/local/aurum/home.js':'home-assistant/www/aurum/home.js','/local/aurum/home.css':'home-assistant/www/aurum/home.css'};
let browser;
before(async()=>{browser=await chromium.launch({executablePath:process.env.BROWSER_PATH,chromiumSandbox:true});});
after(()=>browser?.close());

async function open(t,body,json=()=>null,{waitFor,...options}={}) {
 const context=await browser.newContext({viewport:{width:1440,height:900},offline:true,reducedMotion:'reduce',timezoneId:'UTC',...options});
 t.after(()=>context.close());
 const page=await context.newPage();
 page.setDefaultTimeout(4000);
 await page.route('**/*',route=>{
  const url=new URL(route.request().url());
  if(route.request().isNavigationRequest())return route.fulfill({contentType:'text/html; charset=utf-8',body});
  if(files[url.pathname])return route.fulfill({path:files[url.pathname]});
  const data=json(url);
  return data?route.fulfill({json:data}):route.fulfill({status:204});
 });
 await page.clock.setFixedTime(new Date('2030-01-01T12:30:00Z'));
 const response=waitFor&&page.waitForResponse(reply=>new URL(reply.url()).pathname===waitFor);
 await page.goto('https://demo.invalid/');
 await (await response)?.finished();
 return page;
}

// Lamp A starts at 50%. Commands stay pending until reply() so tests control the timing.
async function openCard(t,options) {
 const page=await open(t,'<!doctype html><meta charset="utf-8"><style>body{margin:0}</style><script src="/local/aurum/home.js"></script>',undefined,options);
 await page.evaluate(()=>{
  const card=document.createElement('aurum-home');
  document.body.append(card);
  card.setConfig({lamps:['light.a','light.b'],light_group:'light.group',weather:'weather.home',
   battery:'sensor.charge',status:'sensor.state',charger:'sensor.source'});
  const state=(state,attributes={})=>({state,attributes});
  const pending=[];
  window.sent=[];
  window.reply=()=>pending.shift()();
  window.report=({lamp='on',percent=50,weather='sunny'})=>{
   card.hass={config:{time_zone:'UTC'},
    callService:(domain,action,data)=>{sent.push([action,data.brightness_pct]);return new Promise(done=>pending.push(done));},
    states:{'light.a':state(lamp,{brightness:percent*2.55}),'light.b':state('off'),'light.group':state('on',{brightness:128,color_temp_kelvin:3000}),
     'weather.home':state(weather,{temperature:22,temperature_unit:'°C'}),
     'sensor.charge':state('84'),'sensor.state':state('Charging'),'sensor.source':state('AC')}};
  };
  report({});
 });
 const slider=page.getByLabel('Lamp A brightness');
 const box=await slider.boundingBox(), y=box.y+box.height/2;
 // The thumb is 12px wide, so its center can't reach the ends of the track.
 const x=value=>box.x+6+(box.width-12)*value/100;
 const cdp=options?.hasTouch&&await page.context().newCDPSession(page);
 const touch=(type,...values)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:values.map(value=>({x:x(value),y}))});
 // The card checks for an unsent edit just after pointerup.
 const settle=()=>page.evaluate(()=>new Promise(done=>setTimeout(done,60)));
 return {page,slider,touch,
  value:async()=>+await slider.inputValue(),
  sent:()=>page.evaluate(()=>sent),
  reply:()=>page.evaluate(()=>reply()),
  report:state=>page.evaluate(state=>report(state),state),
  press:async value=>{
   if(cdp)return touch('touchStart',value);
   await page.mouse.move(x(value),y);
   await page.mouse.down();
  },
  drag:value=>cdp?touch('touchMove',value):page.mouse.move(x(value),y,{steps:4}),
  release:async()=>{await (cdp?touch('touchEnd'):page.mouse.up());await settle();}};
}
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<=2,actual+' is not close to '+expected);

test('a drag sends its final value once and holds the thumb until the reply',async t=>{
 const card=await openCard(t);
 await card.press(50);
 await card.drag(80);
 await card.report({percent:10});
 near(await card.value(),80);
 await card.release();
 const sent=await card.sent();
 assert.equal(sent.length,1);
 assert.equal(sent[0][0],'turn_on');
 near(sent[0][1],80);
 near(await card.value(),80);
 await card.report({percent:80});
 await card.reply();
 await card.report({percent:20});
 assert.equal(await card.value(),20);
});

test('a drag that ends where it began still follows Home Assistant',async t=>{
 const card=await openCard(t);
 await card.press(50);
 await card.drag(80);
 await card.drag(50);
 await card.release();
 assert.deepEqual(await card.sent(),[]);
 await card.report({percent:90});
 assert.equal(await card.value(),90);
});

test('a cancelled touch returns to the reported brightness',async t=>{
 const card=await openCard(t,{hasTouch:true});
 await card.press(50);
 await card.drag(65);
 await card.drag(80);
 near(await card.value(),80);
 await card.touch('touchCancel');
 assert.deepEqual(await card.sent(),[]);
 assert.equal(await card.value(),50);
 await card.report({percent:20});
 assert.equal(await card.value(),20);
});

test('a reply to the last command leaves a newer drag alone',async t=>{
 const card=await openCard(t);
 await card.press(50);
 await card.drag(80);
 await card.release();
 await card.press(80);
 await card.drag(30);
 await card.report({percent:80});
 await card.reply();
 near(await card.value(),30);
 await card.release();
 const sent=await card.sent();
 assert.equal(sent.length,2);
 near(sent[1][1],30);
});

for(const [pointer,options] of [['mouse',{}],['touch',{hasTouch:true}]]) {
 test('a lamp that changes before the first move still gets the chosen value ('+pointer+')',async t=>{
  const card=await openCard(t,options);
  await card.press(50);
  await card.report({percent:20});
  await card.drag(80);
  await card.drag(50);
  await card.release();
  const sent=await card.sent();
  assert.equal(sent.length,1);
  near(sent[0][1],50);
  near(await card.value(),50);
 });

 test('tapping the handle during a pending command keeps its value ('+pointer+')',async t=>{
  const card=await openCard(t,options);
  await card.press(50);
  await card.drag(80);
  await card.release();
  await card.press(80);
  await card.release();
  near(await card.value(),80);
  assert.equal((await card.sent()).length,1);
 });

 test('a drag that ends on the newly reported value keeps following the lamp ('+pointer+')',async t=>{
  const card=await openCard(t,options);
  await card.press(50);
  await card.report({percent:20});
  await card.drag(80);
  await card.drag(20);
  await card.release();
  await card.report({percent:70});
  assert.equal(await card.value(),70);
 });
}

test('repeated arrow keys keep the latest value',async t=>{
 const card=await openCard(t);
 await card.slider.focus();
 await card.page.keyboard.press('ArrowRight');
 await card.page.keyboard.press('ArrowRight');
 await card.report({percent:51});
 await card.reply();
 assert.equal(await card.value(),52);
 assert.deepEqual(await card.sent(),[['turn_on',51],['turn_on',52]]);
});

test('a lamp that drops out mid-drag recovers with its reported brightness',async t=>{
 const card=await openCard(t);
 await card.press(50);
 await card.drag(80);
 await card.report({lamp:'unavailable'});
 assert.equal(await card.slider.isDisabled(),true);
 assert.equal(await card.page.locator('.dial span').first().textContent(),'—');
 await card.release();
 await card.report({percent:20});
 assert.equal(await card.value(),20);
});

// Every condition Home Assistant defines, with an icon that exists in Material Design Icons.
const conditions={'clear-night':'weather-night',cloudy:'weather-cloudy',exceptional:'alert-circle-outline',fog:'weather-fog',
 hail:'weather-hail',lightning:'weather-lightning','lightning-rainy':'weather-lightning-rainy',partlycloudy:'weather-partly-cloudy',
 pouring:'weather-pouring',rainy:'weather-rainy',snowy:'weather-snowy','snowy-rainy':'weather-snowy-rainy',sunny:'weather-sunny',
 windy:'weather-windy','windy-variant':'weather-windy-variant',unavailable:'weather-cloudy-alert',unknown:'weather-cloudy-alert'};
test('each weather condition has a real icon and a readable label',async t=>{
 const card=await openCard(t);
 const icons={}, labels={};
 for(const weather of Object.keys(conditions)){
  await card.report({weather});
  icons[weather]=(await card.page.locator('.conditions ha-icon').getAttribute('icon')).replace('mdi:','');
  labels[weather]=await card.page.locator('.conditions span').textContent();
 }
 assert.deepEqual(icons,conditions);
 assert.equal(labels.partlycloudy,'partly cloudy');
 assert.equal(labels['clear-night'],'clear night');
});

const usedBytes=1063167453921, totalBytes=1354541930237;
for(const [name,percent,shown] of [
 ['the same formula',100*usedBytes/totalBytes,'78%'],
 ['a different order of operations',usedBytes/totalBytes*100,'78%'],
 ['two decimal places',78.49,'78%'],
 ['a percentage that contradicts the byte counts',78.6,'—'],
 ['a percentage sent as text','78.49','—'],
 ['no percentage',undefined,'—']
]) test('backup capacity with '+name+' shows '+shown,async t=>{
 const page=await open(t,html,url=>{
  const data=sample(url);
  if(url.pathname==='/aurum/storage.json')Object.assign(data.pbs.value,{usedBytes,totalBytes,percent});
  return data;
 },{waitFor:'/aurum/storage.json'});
 // TrueNAS and the backup store load separately. Wait for both to be drawn.
 const usage=page.locator('.capacity .usage');
 await usage.filter({hasText:'50%'}).waitFor();
 await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
 assert.equal(await usage.nth(1).textContent(),shown);
});
