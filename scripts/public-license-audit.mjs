import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

function validateRegistry(data){
  const scope=["rtiqaa/.github","rtiqaa/rtiqa","rtiqaa/rtiqa-global","rtiqaa/rtiqaa-platform"];
  if(data?.schemaVersion!==1||!Array.isArray(data.repositories)||data.repositories.length!==scope.length)throw Error("Invalid registry schema or scope");
  const seen=new Set();
  for(const record of data.repositories){
    if(!scope.includes(record.repository)||seen.has(record.repository)||record.branch!=="main"||!Array.isArray(record.rootNotices)||!/^[a-f0-9]{40}$/.test(record.observedCommit))throw Error("Invalid public repository record");
    seen.add(record.repository);
    const names=new Set();
    for(const item of record.rootNotices){
      if(typeof item.name!=="string"||!item.name||item.name.includes("/")||names.has(item.name)||!/^[a-f0-9]{40}$/.test(item.sha))throw Error("Invalid root notice record");
      names.add(item.name);
    }
    if(record.repository==="rtiqaa/rtiqaa-platform"){
      const expressions=record.npm?.observedLicenseExpressions;
      if(!Array.isArray(expressions)||expressions.length===0||new Set(expressions).size!==expressions.length||expressions.some(x=>typeof x!=="string"||!x.trim()))throw Error("Invalid npm license inventory");
    }else if(record.npm!==undefined)throw Error("Unexpected npm target");
  }
  return data.repositories;
}

function inspectRoot(record,entries){
  if(!Array.isArray(entries)||entries.some(x=>!x||typeof x.name!=="string"||typeof x.sha!=="string"))throw Error("Invalid root directory response");
  const actual=entries.filter(x=>/^(?:licenses?|licences?|copying|unlicense|copyright|notice)(?:[._-].*)?$/i.test(x.name));
  const wanted=new Map(record.rootNotices.map(x=>[x.name,x.sha]));
  const found=new Map(actual.map(x=>[x.name,x.sha]));
  const issues=[];
  for(const [name,sha] of wanted){
    if(!found.has(name))issues.push("Root notice removed: "+name);
    else if(found.get(name)!==sha)issues.push("Root notice changed: "+name);
  }
  for(const [name] of found)if(!wanted.has(name))issues.push("New root notice: "+name);
  return issues;
}

function inspectNpmLock(known,lock){
  if(lock?.lockfileVersion!==3||!lock.packages||typeof lock.packages!=="object"||Array.isArray(lock.packages))throw Error("Expected npm lockfile v3 package inventory");
  const entries=Object.entries(lock.packages).filter(([name])=>name!=="");
  if(entries.length===0)throw Error("No dependency entries in lockfile");
  const allowed=new Set(known),counts=new Map(),issues=[];
  for(const [name,pkg] of entries){
    const value=pkg?.license;
    if(typeof value!=="string"||!value.trim()){
      issues.push("Missing declared license: "+name);
      continue;
    }
    counts.set(value,(counts.get(value)??0)+1);
    if(!allowed.has(value))issues.push("New declared license "+value+": "+name);
  }
  return {entries:entries.length,counts:Object.fromEntries([...counts.entries()].sort()),issues};
}

async function requestJson(url){
  const response=await fetch(url,{redirect:"error",signal:AbortSignal.timeout(20000),headers:{"User-Agent":"Rtiqa-public-license-audit","Accept":"application/json"}});
  if(!response.ok)throw Error("Public GitHub request failed: HTTP "+response.status);
  return response.json();
}

async function auditPublic(registry,get=requestJson){
  const records=validateRegistry(registry),reports=[];
  for(const record of records){
    const report={repository:record.repository,issues:[]};
    try{
      const api="https://api.github.com/repos/"+record.repository;
      const meta=await get(api);
      if(meta?.private!==false||meta?.visibility!=="public"||meta?.full_name!==record.repository||meta?.default_branch!==record.branch)throw Error("Repository is not verified as the expected public target");
      const branch=await get(api+"/branches/"+record.branch);
      const sha=branch?.commit?.sha;
      if(typeof sha!=="string"||!/^[a-f0-9]{40}$/.test(sha))throw Error("Invalid branch head");
      report.commit=sha;
      const root=await get(api+"/contents?ref="+sha);
      report.issues.push(...inspectRoot(record,root));
      if(record.npm){
        const lock=await get("https://raw.githubusercontent.com/"+record.repository+"/"+sha+"/package-lock.json");
        const result=inspectNpmLock(record.npm.observedLicenseExpressions,lock);
        report.npm={entries:result.entries,counts:result.counts};
        report.issues.push(...result.issues);
      }
    }catch(error){report.issues.push("Audit could not complete: "+(error instanceof Error?error.message:String(error)));}
    reports.push(report);
  }
  return reports;
}

export { validateRegistry, inspectRoot, inspectNpmLock, auditPublic };

async function main() {
  const registry = JSON.parse(await readFile(new URL("../docs/public-license-baseline.json", import.meta.url), "utf8"));
  const report = await auditPublic(registry);
  console.log(JSON.stringify({ scope: registry.scope, report }, null, 2));
  if (report.some(item => item.issues.length > 0)) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
