# src

Small, readable pieces of the Teams block. The live site still uses the single pasted block.
Each file here is a copy of one feature as shipped in Update 97, kept on its own so it can be
reviewed, tested and later rebuilt into the block.

| File | Feature | Needs from the block |
|---|---|---|
| refresh.js | Pull down to refresh, quiet refresh after 10 minutes away, Update ready card | root, q, gL, document |

Rule: change one file per branch, run docs/test-checklist.md on both phones, then merge.
