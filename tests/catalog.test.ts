import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { normalizeCatalog, localize, searchText, type Translation } from "../lib/catalog.ts";
import { createMedia, mediaMode } from "../lib/media.ts";
const rows=normalizeCatalog(JSON.parse(readFileSync("data/exercises.json","utf8")));
const exercise=rows[0];
test("canonical unique keys, all metadata and no preview links",()=>{
 assert.ok(rows.length>=850); assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
 assert.equal(new Set(rows.map(r=>r.slug)).size,rows.length);
 assert.equal(Object.keys(exercise).length,13);
 assert.ok(!JSON.stringify(rows).includes("previews.movekit.com"));
 assert.throws(()=>normalizeCatalog([exercise,exercise]),/duplicate/);
});
test("localization keeps canonical keys and falls back",()=>{
 const pt=JSON.parse(readFileSync("data/i18n/pt-BR.json","utf8")) as Translation;
 const translated=localize(exercise,pt);
 assert.equal(translated.id,exercise.id); assert.equal(translated.slug,exercise.slug);
 assert.equal(translated.name,pt.exercises[exercise.slug].name);
 assert.equal(localize(exercise,{locale:"test",exercises:{}}).name,exercise.name);
 assert.equal(searchText("Agachaménto"),"agachamento");
});
test("production uses local clips, never preview fallback",()=>{
 assert.equal(mediaMode({NODE_ENV:"production"}),"local");
 assert.equal(mediaMode({NODE_ENV:"development"}),"preview");
 assert.equal(mediaMode({NODE_ENV:"production",MOVEKIT_DEPLOY_STAGE:"staging"}),"preview");
 assert.equal(mediaMode({NODE_ENV:"production",MOVEKIT_DEPLOY_STAGE:"staging",VERCEL_ENV:"production"}),"local");
 const local=createMedia("local",[{...exercise,files:{video:{path:"../public/movekit/video.mp4"},poster:{path:"../public/movekit/poster.webp"}}}]);
 assert.equal(local(exercise)?.videoUrl,"/movekit/video.mp4");
 assert.equal(local(rows[1]),null);
 assert.equal(createMedia("local",[])(exercise),null);
 assert.equal(createMedia("preview",rows)(exercise)?.isPreview,true);
 assert.equal(createMedia("local",[{...exercise,id:"wrong",files:{video:{path:"v.mp4"},poster:{path:"p.webp"}}}])(exercise),null);
});
