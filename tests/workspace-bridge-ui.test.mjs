import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("all five remaining interior workbenches are hosted inside the common LOVA workspace",async()=>{
 const source=await readFile(new URL("../specialty-tools.js",import.meta.url),"utf8");
 for(const id of ["interiorRevit","blender","enscape","twinmotion","chiefArchitect"])assert.match(source,new RegExp('id:"'+id+'"'));
 assert.match(source,/function showSelected\(editorId\)/);
 assert.match(source,/enterProgramChrome\(editor,stage\)/);
 assert.match(source,/document\.body\.classList\.add\('lova-program-focused'\)/);
});

test("shared workspace hub exports and imports the current project draft without persisting it",async()=>{
 const source=await readFile(new URL("../specialty-tools.js",import.meta.url),"utf8");
 assert.match(source,/createLovaWorkspacePackage/);
 assert.match(source,/mergeLovaWorkspacePackage/);
 assert.match(source,/recordLovaWorkspaceActivity/);
 assert.match(source,/تصدير حزمة المشروع كاملة/);
 assert.match(source,/استيراد ودمج حزمة مشروع/);
 assert.match(source,/50\*1024\*1024/);
 assert.ok(source.includes("Object.assign(currentProject,next)"));
 assert.equal(source.includes("window.LOVAStorage.saveProject"),false);
 assert.equal(source.includes("window.LOVACloudSync"),false);
});

test("every new program updates its in-memory project draft under its editor id",async()=>{
 const source=await readFile(new URL("../specialty-tools.js",import.meta.url),"utf8");
 for(const id of ["interiorRevit","blender","enscape","twinmotion","chiefArchitect"])assert.ok(source.includes('"'+id+'"'));
 assert.match(source,/currentProject\.specialtyWorkspace\[editorId\]=snapshot/);
 assert.ok(source.includes("recordLovaWorkspaceActivity(currentProject,activeEditorId)"));
 assert.ok(source.includes("window.LOVA_FLUSH_ACTIVE_EDITOR=saveNow"));
 assert.match(source,/currentProject\.specialtyWorkspaceActive=editorId/);
});

test("shared workspace package import does not overwrite the current project identity",async()=>{
 const source=await readFile(new URL("../workspace-bridge.mjs",import.meta.url),"utf8");
 assert.match(source,/const next = \{ \.\.\.targetProject, specialtyWorkspace: merged/);
 assert.match(source,/projectId: payload\.project\.id/);
 assert.match(source,/function mergeLovaWorkspacePackage/);
});
