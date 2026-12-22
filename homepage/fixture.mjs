// Minimal Homepage shell and deterministic, invented telemetry for browser tests.
export const groups=['Core Infrastructure','Personal Services','Media','Downloads','Administration','Quick Links'];
const script='/api/config/custom.js';
const group=(name,i)=>i===5?
  '<div class="bookmark-group"><h2 class="bookmark-group-name">'+name+'</h2><li class="bookmark" data-name="Reference"><a href="/reference" target="_self" download="list">Ref</a></li></div>':
  '<section class="services-group"><h2 class="service-group-name">'+name+'</h2>'+
  [0,1].map(j=>'<li class="service" data-name="Service '+i+j+'"><a href="/icon"></a><a target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" class="service-title-text" href="/launch/'+i+'/'+j+'">Label</a></li>').join('')+'</section>';
const markup='<div id="layout-groups">'+groups.map(group).join('')+'</div><div id="footer"></div>';
const shell='<div id="page_wrapper"><div id="inner_wrapper" tabindex="-1"></div></div>';
const pageHTML='<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html{font-size:19px}body{margin:0}button{padding:100px}h2{color:red}#inner_wrapper{overflow:auto;height:100vh}</style><link rel="stylesheet" href="/api/config/custom.css"></head><body><div id="__next">'+shell+'</div><script defer src="'+script+'"></script></body></html>';
const hour=[401,321,223,201,225,499,535,750,825,760,701,851,952,650,483,674,805,802,912,859,720,810,521,480];

export const html=pageHTML.replace('tabindex="-1">','tabindex="-1">'+markup);
export function sample(url) {
  const at = Date.parse('2030-01-01T12:30:00Z')/1000;
  const fresh=value=>({state:'fresh',at,until:at+60,value});
  const node=cpu=>({online:fresh('online'),cpu:fresh(cpu),ram:fresh({percent:50,usedGiB:8,totalGiB:16})});
  const trace=source=>Array.from({length:61},(_,i)=>{
    const t=at-900+15*i;
    return i===41 ? null : {t,at:t,source,value:25+12*Math.sin(i+source)};
  });
  const monitorList=Array.from({length:10},(_,i)=>({id:201+i,name:'Demo '+(i+1)}));
  const feeds={
    '/aurum/compute.json':{version:1,generatedAt:at,nodes:{nodea:node(21),nodeb:node(36)},
      history:fresh({nodea:trace(0),nodeb:trace(1)}),quorum:fresh('quorate'),vms:fresh(4),lxcs:fresh(5)},
    '/aurum/storage.json':{version:1,generatedAt:at,datastore:'demo-backup',pbs:fresh({usedBytes:2**40,totalBytes:4*2**40,percent:25})},
    '/aurum/network.json':{version:1,domain:'example.com',generatedAt:at,dns:{adguard:{at,state:'resolved'},pihole:{at,state:'resolved'}}},
    '/aurum/wan/status.json':{version:1,at,probes:true,probeCount:20,gateway:true,gatewayAt:at,state:'online',rxBps:50000000,txBps:5000000,lossPct:0,latencyMs:12,clients:12,uptimeSec:86400},
    '/aurum/codex/status.json':{version:1,at,primary:{minutes:300,left:52,reset:at+3600},secondary:{minutes:10080,left:65,reset:at+172800}},
    pools:[{name:'ExamplePool',healthy:true}],
    dataset:[{pool:'ExamplePool',name:'ExamplePool',used:{parsed:2**40},available:{parsed:2**40}}],
    alerts:{pending:1},
    stats:{num_dns_queries:hour.reduce((a,b)=>a+b),num_blocked_filtering:200,avg_processing_time:.01,time_units:'hours',dns_queries:hour},
    status_page:{publicGroupList:[{monitorList}]},
    heartbeat:{heartbeatList:Object.fromEntries(monitorList.map(({id})=>[id,[{time:new Date(at*1000).toISOString(),status:id===203?0:1}]]))}
  };
  return feeds[url.searchParams.get('endpoint') || url.pathname];
}
