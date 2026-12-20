/** Browser entry (ES module). Implementation: js/site.js */
const v = new URL(import.meta.url).search
await import(`./js/site.js${v}`)
