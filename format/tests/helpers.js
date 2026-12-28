import { readdirSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ArcMoon from "arcmoon";
import { fromHtml } from "hast-util-from-html";

// ArcMoon builds a page's ${ }$ code in a worker thread that gets the process's flags. Node's test runner starts this
// process with flags a worker refuses (ERR_WORKER_INVALID_EXEC_ARGV), so they are cleared here, before the first build.
process.execArgv.length = 0;

// the root of the ArcMoon-Tools repo: the icon packages and tests/corpus are the real .arcm files the tests format
export const root = join(import.meta.dirname, "../..");
const SKIP = new Set(["node_modules", "dist", ".git"]);

export function findArcm(dir = root, out = []) {
	for (const name of readdirSync(dir)) {
		if (SKIP.has(name)) continue;
		const path = join(dir, name);
		if (statSync(path).isDirectory()) findArcm(path, out);
		else if (name.endsWith(".arcm")) out.push(path);
	}
	return out;
}

const BLOCK_EDGE = /\s*(<\/?(?:address|article|aside|blockquote|caption|dd|details|div|dl|dt|fieldset|figcaption|figure|footer|form|h[1-6]|header|hgroup|legend|li|main|nav|ol|p|section|summary|table|tbody|td|tfoot|th|thead|tr|ul)(?: [^>]*)?>)\s*/g;
const KEEP = new Set(["pre", "textarea", "script", "style", "xmp", "listing", "plaintext"]);

// ###################
// The page a source builds: HTML text with white space collapsed (kept inside pre, textarea, script, style)
// ###################
// CSS is minified by ArcMoon: compare it the same way
const cssText = (css) => css.replace(/\s+/g, " ").replace(/\s*([{}:;,])\s*/g, "$1").replace(/;}/g, "}").replace(/'/g, "\"").trim();

export async function page(src) {
	// the whole page as ArcMoon builds it, read back as a tree
	const tree = fromHtml(await new ArcMoon({ src, cwd: tmpdir() }).compile());
	const html = (node, keep, css) => {
		if (node.type === "root") return node.children.map((n) => html(n, keep, css)).join("");
		if (node.type === "text") return css ? cssText(node.value) : keep ? node.value : node.value.replace(/\s+/g, " ");
		if (node.type === "raw") return node.value;
		if (node.type !== "element") return "";
		// ArcMoon's own runtime script holds the page's source text (live [style] CSS, whitespace and all): not compared
		if (node.tagName === "script" && node.properties?.type === "module") return "<script type=\"module\"></script>";
		const attrs = Object.entries(node.properties ?? {}).map(([k, v]) => ` ${k}="${v}"`).join("");
		const inner = node.children.map((n) => html(n, keep || KEEP.has(node.tagName), css || node.tagName === "style")).join("");
		return `<${node.tagName}${attrs}>${inner}</${node.tagName}>`;
	};
	// browsers ignore white space at the edges of block boxes
	return html(tree, false).replace(BLOCK_EDGE, "$1").trim();
}
