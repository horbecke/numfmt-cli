# numfmt-cli

Format numbers with locale-independent thousands separators. No locale data, no
dependencies: the separator, decimal point, and group size come from the caller,
so the same input renders the same way on every machine.

```
node --experimental-strip-types src/cli.ts 1234567.891 --decimals 2
# 1,234,567.89
```

Flags: `--decimals`, `--separator`, `--decimal-point`, `--grouping`, `--trim`.
Numbers can also arrive on stdin. Exit code is 2 for bad flags, 1 for bad input.

Tests: `npm test`
