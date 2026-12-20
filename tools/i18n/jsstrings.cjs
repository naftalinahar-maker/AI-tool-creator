// Lists the Hebrew string literals of a script, with their positions (used by build.py).
//   node jsstrings.cjs file.js  ->  JSON [{start, end, value}]
// Needs the "acorn" parser: npm i acorn (once, anywhere on NODE_PATH).
const fs = require('fs');
const acorn = require('acorn');
const walk = (node, out) => {
  if (!node || typeof node.type !== 'string') return;
  if (node.type === 'Literal' && typeof node.value === 'string' && /[\u0590-\u05FF]/.test(node.value))
    out.push({ start: node.start, end: node.end, value: node.value });
  for (const k in node) {
    const v = node[k];
    if (Array.isArray(v)) v.forEach(x => walk(x, out));
    else if (v && typeof v === 'object' && typeof v.type === 'string') walk(v, out);
  }
};
const src = fs.readFileSync(process.argv[2], 'utf8');
const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true });
const out = []; walk(ast, out);
// acorn positions are UTF-16 offsets; convert to code points for Python slicing
const cp = i => Array.from(src.slice(0, i)).length;
console.log(JSON.stringify(out.map(o => ({ start: cp(o.start), end: cp(o.end), value: o.value }))));
