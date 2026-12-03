import http from "node:http";
import os from "node:os";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { WebSocket, WebSocketServer } from "ws";
const ROOT=path.dirname(fileURLToPath(import.meta.url));
const PORT=Number(process.env.BRIDGE_PORT||8787);
const NOMAD_HOST=process.env.NOMAD_HOST||"192.168.1.4";
const NOMAD_PORT=Number(process.env.NOMAD_PORT||48312);
const ACCESS_TOKEN=process.env.BRIDGE_TOKEN||crypto.randomBytes(24).toString("hex");
const PAIR_FILE=path.join(ROOT,".pair-token");
let pairToken="";try{pairToken=fs.readFileSync(PAIR_FILE,"utf8").trim();}catch{}
function frame(json){const body=Buffer.from(JSON.stringify(json));const h=Buffer.alloc(8);h.writeUInt32BE(body.length,0);h.writeUInt32BE(0,4);return Buffer.concat([h,body]);}
function parseFrame(data){const b=Buffer.isBuffer(data)?data:Buffer.from(data);if(b.length<8)throw Error("Incomplete Nomad Link frame");const j=b.readUInt32BE(0),bin=b.readUInt32BE(4);if(8+j+bin!==b.length)throw Error("Invalid Nomad Link frame length");return JSON.parse(b.subarray(8,8+j).toString("utf8"));}
function validToken(value){const a=Buffer.from(value),b=Buffer.from(ACCESS_TOKEN);return a.length===b.length&&crypto.timingSafeEqual(a,b);}
const server=http.createServer((req,res)=>{if(req.url==="/health"){res.writeHead(200,{"content-type":"application/json","access-control-allow-origin":"*"});res.end(JSON.stringify({ok:true,service:"nomad-camera-bridge"}));return;}res.writeHead(404);res.end("Not found");});
const wss=new WebSocketServer({noServer:true,maxPayload:2*1024*1024});
server.on("upgrade",(req,socket,head)=>{if(new URL(req.url,"http://localhost").pathname!=="/browser"){socket.write("HTTP/1.1 404 Not Found\r\n\r\n");socket.destroy();return;}wss.handleUpgrade(req,socket,head,ws=>wss.emit("connection",ws));});
wss.on("connection",browser=>{let nomad=null,timer=null,closed=false;const send=m=>{if(browser.readyState===WebSocket.OPEN)browser.send(JSON.stringify(m));};const cleanup=()=>{if(closed)return;closed=true;clearInterval(timer);if(nomad&&nomad.readyState<WebSocket.CLOSING)nomad.close();};const fail=m=>{send({type:"bridge_error",message:m});cleanup();if(browser.readyState===WebSocket.OPEN)browser.close(1011,"Bridge error");};
browser.once("message",data=>{let auth;try{auth=JSON.parse(data.toString());}catch{fail("Invalid authentication message.");return;}if(auth.type!=="auth"||typeof auth.token!=="string"||!validToken(auth.token)){fail("Bridge access token is incorrect.");return;}
send({type:"bridge_status",state:"connecting",message:`Connecting to Nomad at ${NOMAD_HOST}:${NOMAD_PORT}…`});nomad=new WebSocket(`ws://${NOMAD_HOST}:${NOMAD_PORT}/`);
nomad.on("open",()=>{nomad.send(frame({type:"hello",protocol:1,pair_token:pairToken,bridge_version:"0.1.0",client_name:"Nomad Camera",device_name:"Mac Bridge",capabilities:["camera"]}));send({type:"bridge_status",state:"connecting",message:"Nomad socket opened. Waiting for pairing…"});});
nomad.on("message",data=>{try{const msg=parseFrame(data);if(msg.type==="hello"&&msg.pair_token){pairToken=msg.pair_token;fs.writeFileSync(PAIR_FILE,pairToken,{mode:0o600});}if(msg.type==="pairing_pending")send({type:"bridge_status",state:"pairing",message:"Approve Nomad Camera in Nomad Sculpt."});else if(msg.type==="hello"){send({type:"bridge_status",state:"connected",message:"Paired with Nomad. Enable camera/view sync in Nomad."});timer=setInterval(()=>{if(nomad?.readyState===WebSocket.OPEN)nomad.send(frame({type:"ping"}));},15000);}else if(msg.type!=="pong")send(msg);}catch(e){fail("Could not read Nomad message: "+e.message);}});
nomad.on("error",()=>fail(`Could not reach Nomad at ${NOMAD_HOST}:${NOMAD_PORT}. Check the IP, port, Wi-Fi, and Nomad Host mode.`));
nomad.on("close",()=>{clearInterval(timer);send({type:"bridge_status",state:"disconnected",message:"Nomad connection closed."});if(browser.readyState===WebSocket.OPEN)browser.close(1000,"Nomad disconnected");});
});browser.on("close",cleanup);browser.on("error",cleanup);});
server.listen(PORT,"0.0.0.0",()=>{const ips=[];for(const list of Object.values(os.networkInterfaces()))for(const item of list||[])if(item.family==="IPv4"&&!item.internal)ips.push(item.address);console.log("\nNomad Camera bridge running.");console.log(`Health: http://localhost:${PORT}/health`);console.log(`Nomad: ws://${NOMAD_HOST}:${NOMAD_PORT}/`);console.log("Bridge access token:",ACCESS_TOKEN);console.log("Keep this token private. LAN:",ips.join(", "), "\n");});
process.on("SIGINT",()=>{server.close();process.exit(0);});
