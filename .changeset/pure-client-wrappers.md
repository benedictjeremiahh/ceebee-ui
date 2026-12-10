---
'@ceebee/ui': patch
---

Mark the compound component wrappers in `@ceebee/ui/client` as side-effect free and move their `displayName` into the wrapping expression, so a bundler drops the antd components a page does not import instead of shipping them all.
