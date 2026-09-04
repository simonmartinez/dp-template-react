import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import "./styles/globals.css"
import sdk from '@forepaas/ts-sdk/services/sdk'
import { AuthProvider } from '@forepaas/rts-authentication/contexts/AuthContext'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { loadConfig, resolveConfigWithFetcher, ensureAllNodeIds } from '@forepaas/rts-architect/services/configLoader'
import { ArchitectApp } from '@forepaas/rts-architect/components/ArchitectApp'
import { EditionProvider } from '@forepaas/rts-edition/contexts/EditionContext'
import { detectToken } from '@forepaas/rts-edition/services/tokenManager'
import { getActiveTag, readSourceFile } from '@forepaas/rts-edition/services/editionApi'
import { useAuthStore } from '@forepaas/rts-authentication/store/authStore'
import DataPlatformApi from '@forepaas/ts-sdk/services/DataPlatformApi'
import type { AppConfig } from '@forepaas/rts-architect/models/config'

const queryClient = new QueryClient()

sdk.start().then(async () => {
  const editionToken = detectToken()
  let config: AppConfig
  let editionProps: {
    rawGlobal: Record<string, any>
    appName: string
    tagName: string
    baseUrl: string
    initialBaseVersions: Map<string, string>
  } | null = null

  if (editionToken) {
    const baseUrl = sdk.envs.DATAPLANT_URL
    const appName = sdk.envs.APP_NAME
    const { tagName } = await getActiveTag(baseUrl, appName)
    const rawGlobal = await readSourceFile(baseUrl, appName, tagName, 'config/global.json')

    const initialBaseVersions = new Map<string, string>()
    const resolved = await resolveConfigWithFetcher(rawGlobal, sdk.envs, (relativePath) => {
      return readSourceFile(baseUrl, appName, tagName, 'config/' + relativePath).then((data) => {
        initialBaseVersions.set('config/' + relativePath, JSON.stringify(data))
        return data
      })
    }) as AppConfig
    config = ensureAllNodeIds(resolved)
    editionProps = { rawGlobal, appName, tagName, baseUrl, initialBaseVersions }

    // Use the admin token to create a CAM session so the app is fully authenticated
    try {
      const sessionRes = await DataPlatformApi.checkSession(editionToken)
      useAuthStore.getState().setSession(sessionRes.data)
    } catch {
      // Session creation failed — edition mode still works, just no user session
    }
  } else {
    config = await loadConfig(sdk.envs)
  }

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <EditionProvider initialConfig={config} {...editionProps}>
          <AuthProvider>
            <ArchitectApp config={config} />
          </AuthProvider>
        </EditionProvider>
      </QueryClientProvider>
    </StrictMode>,
  )
})
