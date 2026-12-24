---
"@nova_js/web": patch
---

Performance tracks label the document's server spans correctly again: the `nova-shell` metric from the navigation entry showed as ` · server` instead of `shell · server`, and a `nova-boundary` metric showed its raw owner path instead of `boundary <path> · server`.
