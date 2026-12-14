#!/usr/bin/env node
// Script de build sans dépendance : génère portfolio.min.css et portfolio.min.js
// Usage : node build.js
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;

function minifyCSS(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};:,>~+])\s*/g, '$1')
    .replace(/;}/g, '}')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .trim();
}

function minifyJS(src) {
  // Tokenizer sûr : préserve chaînes, template literals et regex simples ; retire commentaires et espaces superflus
  let out = '';
  let i = 0;
  const n = src.length;
  while (i < n) {
    const c = src[i];
    const next = src[i + 1];
    // Chaînes et template literals
    if (c === '"' || c === "'" || c === '`') {
      const q = c;
      out += c;
      i++;
      while (i < n) {
        if (src[i] === '\\' && i + 1 < n) {
          out += src[i] + src[i + 1];
          i += 2;
          continue;
        }
        out += src[i];
        if (src[i] === q) { i++; break; }
        i++;
      }
      continue;
    }
    // Commentaire ligne
    if (c === '/' && next === '/') {
      i += 2;
      while (i < n && src[i] !== '\n') i++;
      continue;
    }
    // Commentaire bloc
    if (c === '/' && next === '*') {
      i += 2;
      while (i < n && !(src[i] === '*' && src[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    out += c;
    i++;
  }
  // Nettoyage des lignes vides et indentation
  return out
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean)
    .join('\n');
}

function buildFile(srcName, outName, fn) {
  const srcPath = path.join(ROOT, srcName);
  const outPath = path.join(ROOT, outName);
  const raw = fs.readFileSync(srcPath, 'utf8');
  const min = fn(raw);
  fs.writeFileSync(outPath, min, 'utf8');
  const gain = Math.round((1 - Buffer.byteLength(min) / Buffer.byteLength(raw)) * 100);
  console.log(`${srcName} (${Buffer.byteLength(raw)} o) -> ${outName} (${Buffer.byteLength(min)} o, -${gain} %)`);
}

buildFile('portfolio.css', 'portfolio.min.css', minifyCSS);
buildFile('portfolio.js', 'portfolio.min.js', minifyJS);
