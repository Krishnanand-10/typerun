# Tasks: `ghost-replay-and-share`

- [x] Create `packages/ghost-replay/package.json` and `packages/ghost-replay/tsconfig.json`
- [x] Implement pure base64url `createReplayCodec` in `packages/ghost-replay/src/codec.ts`
- [x] Implement `createGhostEngine` in `packages/ghost-replay/src/engine.ts` and export from `index.ts`
- [x] Add root `tsconfig.json` reference and Vitest unit tests in `packages/ghost-replay/src/ghost.test.ts`
- [x] Run `openspec validate ghost-replay-and-share` and `make verify`
