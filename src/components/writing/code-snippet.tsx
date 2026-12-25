import { FileCode2Icon } from "lucide-react";
import { Prism, useTokenize } from "prism-react-renderer";
import { Fragment } from "react";

import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block";

const typescript = Prism.languages.insertBefore(
  "typescript",
  "operator",
  {
    "type-name": /\b[A-Z][\w$]*\b/,
    property: /\b[a-z_]\w*(?=\s*:)/,
  },
  { typescript: Prism.languages.typescript },
);

function wrapPath(value: string) {
  if (!value.includes("/")) return value;

  return value.split("/").map((segment, index) => (
    <Fragment key={index}>
      {index > 0 && (
        <>
          /<wbr />
        </>
      )}
      {segment}
    </Fragment>
  ));
}

export function CodeSnippet({
  source,
  filename,
  language = "ts",
}: {
  source: string;
  filename?: string;
  language?: string;
}) {
  const grammar = language === "ts" || language === "typescript" ? typescript : Prism.languages[language];
  const lines = useTokenize({ prism: Prism, code: source, language, grammar });

  const actions = (
    <CodeBlockActions>
      <CodeBlockCopyButton key={source} value={source} size="icon" />
    </CodeBlockActions>
  );

  return (
    <CodeBlock className="my-6">
      {filename ? (
        <CodeBlockHeader>
          <CodeBlockTitle>
            <FileCode2Icon aria-hidden />
            {filename}
          </CodeBlockTitle>
          {actions}
        </CodeBlockHeader>
      ) : (
        actions
      )}
      <CodeBlockContent wrap aria-label={filename ?? "Code example"}>
        {lines.map((line, index) => (
          <CodeBlockLine
            key={index}
            wrapIndent={Math.min(8, 2 + (line[0]?.content.match(/^ +/)?.[0].length ?? 0))}
            className={filename ? undefined : "first:pe-12"}
          >
            {line.map((token, tokenIndex) => (
              <span key={tokenIndex} className={token.types.join(" ")}>
                {wrapPath(token.content)}
              </span>
            ))}
          </CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  );
}
