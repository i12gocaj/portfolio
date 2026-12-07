import { defineHastPlugin } from "satteri";
import { opensNewTab } from "../lib/links";

/** Enlaces del Markdown que salen de la web (otros sitios, PDFs): pestaña nueva. */
export const newTabLinks = defineHastPlugin({
  name: "new-tab-links",
  element: {
    filter: ["a"],
    visit(node, context) {
      const href = String(node.properties?.href ?? "");
      if (opensNewTab(href)) {
        context.setProperty(node, "target", "_blank");
        context.setProperty(node, "rel", ["noopener", "noreferrer"]);
      }
    },
  },
});
