export function clockLabel(angle) {
  const halfHours = ((Math.round(angle / 15) % 24) + 24) % 24;
  const hour = Math.floor(halfHours / 2) || 12;
  return halfHours % 2 ? `half past ${hour}` : `${hour} o’clock`;
}
export function movementInstruction(name, before, after, note = '') {
  const turn = ((after.angle - before.angle + 540) % 360) - 180;
  const distance = after.dist - before.dist;
  const direction = Math.abs(turn) < 0.5 ? 'Keep the same clock direction.' : Math.abs(turn) === 180 ? 'Move to the opposite side of the batter.' : `Move ${turn > 0 ? 'clockwise' : 'anticlockwise'} around the batter.`;
  const depth = Math.abs(distance) < 1 ? 'Maintain your distance from the batter.' : distance > 0 ? 'Move further towards the boundary.' : 'Move closer to the batter.';
  return `${name}: from ${before.position ? before.position + ", " : ""}${clockLabel(before.angle)}, ${before.depth}, to ${after.position ? after.position + ", " : ""}${clockLabel(after.angle)}, ${after.depth}. ${direction} ${depth}${note.trim() ? ` Coach’s instruction: ${note.trim()}` : ''}`;
}
export function cleanNames(value, validIds) {
  const names = Object.create(null);
  if (!value || typeof value !== 'object' || Array.isArray(value)) return names;
  for (const id of validIds) if (typeof value[id] === 'string' && value[id].trim()) names[id] = value[id].trim().slice(0, 60);
  return names;
}
