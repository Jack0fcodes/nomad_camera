import http from "node:http";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const PORT=Number(process.env.PORT||8787);
const TYPES={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".json":"application/json; charset=utf-8",".svg":"image/svg+xml",".png":"image/png",".ico":"image/x-icon"};
const server=http.createServer((req,res)=>{
  let pathname;
  try{pathname=decodeURIComponent(new URL(req.url,"http://localhost").pathname);}catch{res.writeHead(400);res.end("Bad request");return;}
  const requested=pathname==="/"?"/index.html":pathname;
  const file=path.resolve(ROOT,"."+requested);
  if(!file.startsWith(ROOT+path.sep)&&file!==path.join(ROOT,"index.html")){res.writeHead(403);res.end("Forbidden");return;}
  fs.readFile(file,(error,data)=>{
    if(error){res.writeHead(error.code==="ENOENT"?404:500,{"content-type":"text/plain; charset=utf-8"});res.end(error.code==="ENOENT"?"Not found":"Server error");return;}
    res.writeHead(200,{"content-type":TYPES[path.extname(file)]||"application/octet-stream","cache-control":"no-store"});
    res.end(data);
  });
});
server.listen(PORT,"0.0.0.0",()=>{
  const ips=[];
  for(const entries of Object.values(os.networkInterfaces()))for(const item of entries||[])if(item.family==="IPv4"&&!item.internal)ips.push(item.address);
  console.log("\nNomad Camera is available on your local Wi-Fi:");
  for(const ip of ips)console.log(`  http://${ip}:${PORT}`);
  console.log("\nKeep this Terminal window open. No tunnel or npm install is required.\n");
});
process.on("SIGINT",()=>server.close(()=>process.exit(0)));