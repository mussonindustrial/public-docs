import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, posix, resolve, sep } from "node:path";
import { Application, type TypeDocOptions } from "typedoc";
import type { PluginOptions } from "typedoc-plugin-markdown";
import { ensureCategory, frontMatter } from "./generated-files.ts";
import type { ModuleReference } from "./types.ts";

type DocumentedModule = {
  file: string;
  title: string;
};

type JavaScriptSection = {
  directory: string;
  label: string;
  parent?: { directory: string; label: string };
  modules: Record<string, DocumentedModule>;
};

type TypeDocModule = { name: string };
type TypeDocProject = { children?: TypeDocModule[] };

const sections: JavaScriptSection[] = [
  {
    directory: "javascript",
    label: "JavaScript API",
    modules: { globals: { file: "globals", title: "Globals" } },
  },
  {
    directory: "client-resources/api",
    label: "API Reference",
    parent: { directory: "client-resources", label: "Client Resources" },
    modules: {
      "system:periscope": { file: "periscope", title: "system:periscope" },
      "system:perspective": {
        file: "perspective",
        title: "system:perspective",
      },
    },
  },
];

const workDirectory = resolve("generated/embr/typedoc");

const markdownOptions: Partial<TypeDocOptions & PluginOptions> = {
  plugin: ["typedoc-plugin-markdown"],
  entryPointStrategy: "merge",
  outputFileStrategy: "modules",
  fileExtension: ".mdx",
  entryFileName: "index",
  readme: "none",
  hidePageHeader: true,
  hideBreadcrumbs: true,
  useCodeBlocks: true,
  parametersFormat: "table",
  groupOrder: ["Variables", "Functions", "*"],
  useHTMLAnchors: true,
  logLevel: "Error",
};

export async function writeJavaScriptPages(
  versionDirectory: string,
  reference: ModuleReference,
) {
  const project = reference.javascript as TypeDocProject | undefined;
  if (!project?.children) return;

  for (const [index, section] of sections.entries()) {
    const modules = project.children
      .filter((module) => module.name in section.modules)
      .map((module) => ({
        ...module,
        name: section.modules[module.name].file,
      }));
    if (modules.length === 0) continue;

    const sectionWork = join(workDirectory, `${index}`);
    rmSync(sectionWork, { recursive: true, force: true });
    mkdirSync(sectionWork, { recursive: true });
    const projectFile = join(sectionWork, "project.json");
    writeFileSync(
      projectFile,
      JSON.stringify({ ...project, children: modules, groups: undefined }),
    );

    const output = join(sectionWork, "pages");
    await renderMarkdown(projectFile, output);
    if (section.parent)
      ensureCategory(
        join(versionDirectory, section.parent.directory),
        section.parent.label,
      );
    copyPages(output, join(versionDirectory, section.directory), section);
  }
}

async function renderMarkdown(projectFile: string, output: string) {
  const app = await Application.bootstrapWithPlugins({
    ...markdownOptions,
    entryPoints: [projectFile.split(sep).join(posix.sep)],
    out: output,
  });
  const project = await app.convert();
  if (!project) throw new Error(`TypeDoc could not read ${projectFile}`);
  await app.generateOutputs(project);
}

function copyPages(
  output: string,
  destination: string,
  section: JavaScriptSection,
) {
  ensureCategory(destination, section.label);
  for (const { file, title } of Object.values(section.modules)) {
    const page = readFileSync(join(output, `${file}.mdx`), "utf8");
    const body = withHeadingIds(page).replace(/^# .*$/m, `# ${title}`);
    writeFileSync(
      join(destination, `${file}.mdx`),
      `${frontMatter({ title })}${body}`,
    );
  }
}

const headingAnchor = /<a id="([^"]+)"><\/a>\r?\n\r?\n(#{1,6} [^\r\n]+)/g;

function withHeadingIds(page: string) {
  return page.replace(
    headingAnchor,
    (_, id: string, heading: string) => `${heading} \\{#${id}\\}`,
  );
}
