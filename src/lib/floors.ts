import type { ThemeFloor } from '../render/types'

export function floorProps(
  floors: ThemeFloor[] | undefined,
  type: string,
): Record<string, unknown> {
  const hit = (floors ?? []).find((floor) => floor.type === type)
  return hit?.props && typeof hit.props === 'object' ? hit.props : {}
}
