// Controllo tapis via FTMS (Fitness Machine Service 0x1826). Bluetooth SIG FTMS v1.0.
// Control Point 0x2AD9: 0x00 request control, 0x02 set speed (uint16, 0.01 km/h), 0x03 set incline (sint16, 0.1 %),
// 0x07 start/resume, 0x08 stop(0x01)/pause(0x02). Risposta: 0x80, opcode, result (0x01 = ok).
const TM={dev:null,cp:null,ok:false,q:Promise.resolve(),pend:{},logFn:null,rangeRead:false,
 speedR:{min:1,max:16,inc:.1},incR:{min:0,max:10,inc:.5},
 log(s){if(TM.logFn)TM.logFn(s)},
 hex:dv=>[...new Uint8Array(dv.buffer)].map(b=>b.toString(16).padStart(2,"0")).join(" "),
 parseData(dv){let o=2;const f=dv.getUint16(0,true),r={};
  if(!(f&1)){r.speed=dv.getUint16(o,true)/100;o+=2}
  if(f&2)o+=2;if(f&4){r.dist=dv.getUint8(o)|dv.getUint8(o+1)<<8|dv.getUint8(o+2)<<16;o+=3}
  if(f&8){r.incl=dv.getInt16(o,true)/10;o+=4}if(f&16)o+=4;if(f&32)o+=1;if(f&64)o+=1;
  if(f&128){r.kcal=dv.getUint16(o,true);o+=5}if(f&256){r.hr=dv.getUint8(o);o+=1}if(f&512)o+=1;if(f&1024){r.elapsed=dv.getUint16(o,true);o+=2}return r},
 onResp(dv){if(dv.getUint8(0)!==0x80)return;const op=dv.getUint8(1),res=dv.getUint8(2);TM.log("<- op 0x"+op.toString(16)+" result "+res);if(TM.pend[op]){const f=TM.pend[op];delete TM.pend[op];f(res)}},
 clamp:(x,R)=>Math.min(R.max,Math.max(R.min,x)),
 qSpeed(v){const R=TM.speedR;return +TM.clamp(Math.round(v/R.inc)*R.inc,R).toFixed(2)},
 qInc(g){const R=TM.incR;return +TM.clamp(Math.round(g/R.inc)*R.inc,R).toFixed(2)},
 async connect(onData,onState,logFn){TM.logFn=logFn;
  const dev=await navigator.bluetooth.requestDevice({filters:[{services:[0x1826]},{namePrefix:"Domyos"}],optionalServices:[0x1826]});TM.dev=dev;
  dev.addEventListener("gattserverdisconnected",()=>{TM.ok=false;onState("off",dev.name)});
  const srv=await dev.gatt.connect(),svc=await srv.getPrimaryService(0x1826);
  try{const v=await (await svc.getCharacteristic(0x2AD4)).readValue();TM.speedR={min:v.getUint16(0,true)/100,max:v.getUint16(2,true)/100,inc:(v.getUint16(4,true)/100)||.1};
   const w=await (await svc.getCharacteristic(0x2AD5)).readValue();TM.incR={min:w.getInt16(0,true)/10,max:w.getInt16(2,true)/10,inc:(w.getUint16(4,true)/10)||.5};TM.rangeRead=true}catch(e){TM.rangeRead=false;TM.log("range non letti: "+e.message)}
  try{const d=await svc.getCharacteristic(0x2ACD);await d.startNotifications();d.addEventListener("characteristicvaluechanged",e=>{try{onData(TM.parseData(e.target.value))}catch(x){}})}catch(e){TM.log("dati non disponibili")}
  TM.cp=await svc.getCharacteristic(0x2AD9);await TM.cp.startNotifications();TM.cp.addEventListener("characteristicvaluechanged",e=>TM.onResp(e.target.value));
  TM.ok=true;onState("on",dev.name)},
 send(bytes,tag){const op=bytes[0];TM.q=TM.q.then(async()=>{if(!TM.ok||!TM.cp)throw new Error("tapis non collegato");
  const p=new Promise(res=>{TM.pend[op]=res;setTimeout(()=>{if(TM.pend[op]===res){delete TM.pend[op];res(-1)}},2500)});
  const data=new Uint8Array(bytes);TM.log("-> "+tag+" ["+[...data].map(b=>b.toString(16).padStart(2,"0")).join(" ")+"]");
  await (TM.cp.writeValueWithResponse||TM.cp.writeValue).call(TM.cp,data);return await p}).catch(e=>{TM.log("ERR "+e.message);return -2});return TM.q},
 requestControl:()=>TM.send([0x00],"request control"),
 start:()=>TM.send([0x07],"start"),
 stop:()=>TM.send([0x08,0x01],"stop"),
 setSpeed(k){const v=Math.round(TM.qSpeed(k)*100);return TM.send([0x02,v&255,(v>>8)&255],"speed "+k)},
 setIncline(p){const v=Math.round(TM.qInc(p)*10)&0xFFFF;return TM.send([0x03,v&255,(v>>8)&255],"incline "+p)}
};if(typeof module!=="undefined")module.exports=TM;