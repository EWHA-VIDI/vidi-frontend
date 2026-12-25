import { defineConfig } from 'orval'

// VIDI-87 공개 전 MSW 검증용 계약
export default defineConfig({
  auth: { input: 'docs/VIDI-88/auth.openapi.json', output: { schemas: 'src/api/generated/model' } },
})
