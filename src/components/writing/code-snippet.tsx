import { FileCode2Icon } from "lucide-react";
import type { Token } from "prism-react-renderer";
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

export function CodeSnippet({ source, lines, filename }: { source: string; lines: string; filename?: string }) {
  const tokens: Token[][] = JSON.parse(lines);

  const actions = (
    <CodeBlockActions>
      <CodeBlockCopyButton value={source} size="icon" aria-label={filename && `Copy ${filename}`} />
    </CodeBlockActions>
  );

  return (
    <CodeBlock className="my-6">
      {filename ? (
        <CodeBlockHeader>
          <CodeBlockTitle>
            <FileCode2Icon />
            {filename}
          </CodeBlockTitle>
          {actions}
        </CodeBlockHeader>
      ) : (
        actions
      )}
      <CodeBlockContent wrap>
        {tokens.map((line, index) => (
          <CodeBlockLine
            key={index}
            wrapIndent={Math.min(8, 2 + (line[0].content.match(/^ +/)?.[0].length ?? 0))}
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
