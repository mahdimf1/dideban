import fs from "node:fs"
const m = fs.readFileSync("lib/generated-products.ts", "utf8")
const withImg = [...m.matchAll(/"image": "\/images/g)].length
const ids = [...m.matchAll(/"id": /g)].length
console.log(JSON.stringify({ ids, withImg }))
