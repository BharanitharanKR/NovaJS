# Security policy

## Supported versions

Security fixes go into the latest published version of each `@nova_js/*` package. Upgrade to the latest version to get them.

## Reporting a vulnerability

Please don't open a public issue for a security problem.

Report it privately through GitHub instead: open the **Security** tab of this repository and choose **Report a vulnerability**, or use [this link](https://github.com/BharanitharanKR/NovaJS/security/advisories/new).

Please include:

- the package and version
- what an attacker could do
- the steps, or a small project, that reproduce it

You should get a first reply within a week. Once a fix is released, the advisory is published and credits you, unless you'd rather stay anonymous.

## What counts

These areas are the most likely to have security impact:

- escaping in server-rendered HTML (cross-site scripting)
- server functions and the serialization codec in `@nova_js/web`
- the development server endpoints added by `@nova_js/vite-plugin`

A bug that only affects your own code running in your own page, such as passing untrusted HTML to `innerHTML`, is not a NovaJS vulnerability.
