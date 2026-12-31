import { randomBytes } from "node:crypto";
import { makeMatch, upgradeMatch, chooseSpecies, actions, addAction, Duel, settle, advanceMatch, reroll, FINAL } from "../../public/rivals-game/engine.js";

const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const newCode = () => Array.from(randomBytes(8), n => letters[n % 32]).join("");
export const validCode = code => typeof code === "string" && /^[A-HJ-NP-Z2-9]{8}$/.test(code);
export class RoomError extends Error {
  constructor(message, status = 409) { super(message); this.status = status; }
}
export function newRoom(key) {
  return { seats: [key], match: makeMatch("online"), ready: [false, false], series: 1, reveal: 0 };
}

function startDraft(room, side) {
  // A room saved under the old two-ready rule may already have the
  // opponent's consent. Otherwise keep their recap available on reload.
  const other = 1 - side;
  if (!room.ready[other]) {
    room.review = { side: other, player: structuredClone(room.match.players[other]), reveal: room.reveal };
  }
  advanceMatch(room.match);
  room.ready = [false, false];
  room.reveal = 0;
}

// A row lock serializes writers. Reject stale requests from reloaded tabs.
export function change(room, key, body) {
  const { op, choice, day, series, tokens } = body;
  const m = upgradeMatch(room.match);
  const side = room.seats.indexOf(key);
  if (op === "join") {
    if (side >= 0 && room.ready[side] && m.screen === "recap" && m.day < FINAL) {
      startDraft(room, side);
      return true;
    }
    if (side !== -1) return false;
    if (room.seats.length === 2) throw new RoomError("Both seats are taken. Rejoin on your original browser.");
    room.seats.push(key);
    return true;
  }
  if (side < 0) throw new RoomError("Rejoin this room on your original browser.", 403);
  if (op === "sync") return false;
  if (room.seats.length !== 2 || series !== room.series) return false;
  // The first player already dealt this day. Acknowledge only the other
  // seat's previous recap, without redealing or touching any locked pick.
  if (room.review?.side === side) {
    if (op !== "next" || day !== m.day - 1) return false;
    delete room.review;
    return true;
  }
  if (day !== m.day) return false;
  if (op === "next") {
    if (m.screen !== "recap" || room.ready[side]) return false;
    if (day < FINAL) {
      startDraft(room, side);
    } else {
      room.ready[side] = true;
      if (!room.ready.every(Boolean)) return true;
      room.match = makeMatch("online");
      room.series++;
      room.ready = [false, false];
      room.reveal = 0;
    }
    return true;
  }
  const player = m.players[side];
  if (m.screen !== "pick" || m.locked[side] || player.tokens !== tokens) return false;
  // A delayed species reroll must never spend a reroll on the new ability hand.
  if (body.phase !== player.phase) return false;
  if (op === "species") {
    if (!chooseSpecies(player, choice)) throw new RoomError("Choose a species from your current hand.", 400);
    return true;
  }
  if (op === "roll") return reroll(player);
  if (op !== "pick" || !Array.isArray(choice) || choice.length !== 2 ||
      !actions(player).some(([i, k]) => i === choice[0] && k === choice[1])) {
    throw new RoomError("Pick one of your current cards.", 400);
  }
  m.locked[side] = choice;
  if (m.locked.every(Boolean)) {
    m.players.forEach((p, i) => addAction(p.team, day, m.locked[i], !p.rareFormat));
    m.screen = "versus";
    const fight = new Duel(m.players.map(p => p.team), day, m.seed);
    while (!fight.done) fight.tick();
    settle(m, fight);
    room.reveal = Date.now() + 3800;
  }
  return true;
}

// Never serialize a raw room. Each seat sees only its own hand and rerolls.
export function view(room, key) {
  const side = room.seats.indexOf(key);
  if (side < 0) throw new RoomError("This seat is no longer available.", 403);
  const current = upgradeMatch(room.match);
  const review = room.review?.side === side ? room.review : null;
  const last = current.days.at(-1);
  // Both picks are required before the next fight can settle, so the
  // latest completed day stays fixed until this seat leaves its recap.
  const m = review ? {
    ...current, day: last.wave, screen: "recap", locked: last.picks, seed: last.seed,
    players: last.teams.map((team, i) => i === side ? review.player : { team, wave: last.wave }),
  } : current;
  const revealed = m.screen === "recap";
  const players = m.players.map((p, i) => i === side ? p :
    { team: p.team, wave: p.wave, relics: [], charms: [], risk: 0, losses: 0, duel: true });
  return {
    side, series: room.series, joined: room.seats.length === 2, ready: room.ready,
    picked: m.locked.map(Boolean), startsIn: Math.max(0, (review?.reveal ?? room.reveal) - Date.now()),
    match: {
      mode: "online", turn: side, players, screen: m.screen, classic:m.classic,
      score: m.score, day: m.day, days: m.days,
      locked: revealed ? m.locked : m.locked.map((a, i) => i === side ? a : null),
      seed: revealed ? m.seed : null,
    },
  };
}
