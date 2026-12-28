import type { System } from './system';

export const playerAbility: System = {
  update(world, dt) {
    const { player, intent } = world;
    player.abilityCooldown = Math.max(0, player.abilityCooldown - dt);
    if (!intent.ability || player.abilityCooldown > 0 || player.hp <= 0) return;
    const { character } = player;
    player.abilityCooldown = character.ability.cooldown / player.modifiers.abilityRate;
    world.events.push({ type: 'abilityUsed', x: player.x, y: player.y, angle: player.aimAngle, character });
    character.ability.activate(world);
  },
};
