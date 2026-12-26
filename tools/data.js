'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');

function load(file, name) {
  const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const sandbox = {};
  vm.createContext(sandbox);
  new vm.Script(src + '\nthis.__out = ' + name + ';').runInContext(sandbox);
  return sandbox.__out;
}

function esc(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

module.exports = {
  ROOT,
  esc,
  loadProjects: () => load('js/project-data.js', 'projects'),
  loadHobbies: () => load('js/hobby-data.js', 'hobbies'),
  loadDesk: () => load('js/desk-data.js', 'deskData')
};
