export function ExternalLink({ children, ...props }: React.ComponentProps<"a">) {
  return (
    <a target="_blank" rel="noreferrer noopener" {...props}>
      {children}
    </a>
  );
}
