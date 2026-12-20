import { getRouteApi } from '@tanstack/react-router'
import type { Settings } from './settings'

const root = getRouteApi('__root__')
export const useSettings = () => root.useLoaderData() as Settings
