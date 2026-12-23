// The map in a browser, its texts made anew first: node serve.mjs
import './build.mjs';
import {createServer} from 'node:http';
import {readFile} from 'node:fs';
const TYPE={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript'};
createServer((ask,answer)=>{ const path=new URL(ask.url,'http://localhost').pathname.replace(/\/$/,'/index.html');
  readFile(import.meta.dirname+'/map'+path,(lost,file)=>answer.writeHead(lost?404:200,{'content-type':TYPE[path.split('.').at(-1)]??'text/plain','cache-control':'no-cache'}).end(file));
}).listen(process.env.PORT??8765,'127.0.0.1');
