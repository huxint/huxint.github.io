// $$…$$, \[…\], \(…\), then $…$ with pandoc's rules: no space inside the
// delimiters and no digit after the closing one, so prices stay prices.
export const MATH =
  /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|(?<![\\$A-Za-z0-9])\$(?![\s$])((?:\\[\s\S]|[^$\\])+?)(?<![\s\\])\$(?![\d$])/g;
